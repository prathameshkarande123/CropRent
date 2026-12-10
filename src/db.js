import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { auth, firestore } from "./firebase";

const collectionNames = ["equipment", "bookings", "reviews", "reports"];
const cache = Object.fromEntries(collectionNames.map((name) => [name, []]));
cache.notifications = [];
const userCache = {};
const subscribers = new Set();
let stopListeners = [];
let currentUid = null;
let currentIsAdmin = false;

const cacheProfile = (id, data) => {
  const role = id !== currentUid ? data.role : currentIsAdmin ? "admin" : data.role === "admin" ? "farmer" : data.role;
  userCache[id] = { id, ...data, role };
};

const emit = () => subscribers.forEach((subscriber) => subscriber());

export const subscribe = (subscriber) => {
  subscribers.add(subscriber);
  return () => subscribers.delete(subscriber);
};

export const stopDataSync = () => {
  stopListeners.forEach((stop) => stop());
  stopListeners = [];
};

export const initializeData = async (uid) => {
  stopDataSync();
  currentUid = uid;
  currentIsAdmin = false;
  const profileRef = doc(firestore, "users", uid);
  let profileSnapshot = await getDoc(profileRef);
  if (!profileSnapshot.exists()) {
    const legacyProfile = (() => {
      try {
        return JSON.parse(localStorage.getItem("users") || "{}")[uid] || null;
      } catch {
        return null;
      }
    })();
    if (!legacyProfile) return null;
    await setUser(uid, legacyProfile);
    profileSnapshot = await getDoc(profileRef);
  }

  const adminRef = doc(firestore, "admins", uid);
  currentIsAdmin = (await getDoc(adminRef)).exists();
  cacheProfile(uid, profileSnapshot.data());
  const refs = collectionNames.map((name) => getDocs(collection(firestore, name)));
  refs.push(getDocs(query(collection(firestore, "notifications"), where("userId", "==", uid))));
  const snapshots = await Promise.all(refs);
  collectionNames.forEach((name, index) => {
    cache[name] = snapshots[index].docs.map((item) => ({ id: item.id, ...item.data() }));
  });
  cache.notifications = snapshots.at(-1).docs.map((item) => ({ id: item.id, ...item.data() }));
  emit();

  stopListeners = collectionNames.map((name) =>
    onSnapshot(collection(firestore, name), (snapshot) => {
      cache[name] = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
      emit();
    })
  );
  stopListeners.push(
    onSnapshot(query(collection(firestore, "users")), (snapshot) => {
      Object.keys(userCache).forEach((id) => delete userCache[id]);
      snapshot.docs.forEach((item) => {
        cacheProfile(item.id, item.data());
      });
      emit();
    }),
    onSnapshot(doc(firestore, "users", uid), (snapshot) => {
      if (snapshot.exists()) cacheProfile(uid, snapshot.data());
      else delete userCache[uid];
      emit();
    }),
    onSnapshot(adminRef, (snapshot) => {
      currentIsAdmin = snapshot.exists();
      const profile = userCache[uid];
      if (profile) cacheProfile(uid, { ...profile, role: snapshot.exists() ? "admin" : profileSnapshot.data().role });
      emit();
    }),
    onSnapshot(query(collection(firestore, "notifications"), where("userId", "==", uid)), (snapshot) => {
      cache.notifications = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
      emit();
    })
  );
  return userCache[uid] || null;
};

export const users = () => userCache;
export const getUser = (id) => userCache[id] || null;
export const getRole = (id) => getUser(id)?.role || null;
export const setUser = async (id, data) => {
  const role = data.role === "owner" ? "owner" : "farmer";
  const profile = { ...data, role, verified: role === "farmer" };
  await setDoc(doc(firestore, "users", id), profile);
  userCache[id] = { id, ...profile };
  emit();
  return userCache[id];
};
export const patchUser = async (id, data) => {
  await updateDoc(doc(firestore, "users", id), data);
  userCache[id] = { ...userCache[id], ...data };
  emit();
};

export const list = (name) => cache[name] || [];
export const add = async (name, value) => {
  const ref = doc(collection(firestore, name));
  const item = { ...value, id: ref.id, created: Date.now() };
  await setDoc(ref, item);
  cache[name] = [...list(name).filter((existing) => existing.id !== ref.id), item];
  emit();
  return item.id;
};
export const upd = async (name, id, data) => {
  await updateDoc(doc(firestore, name, id), data);
  cache[name] = list(name).map((item) => (item.id === id ? { ...item, ...data } : item));
  emit();
};
export const del = async (name, id) => {
  await deleteDoc(doc(firestore, name, id));
  cache[name] = list(name).filter((item) => item.id !== id);
  emit();
};

export const notify = (userId, msg) =>
  add("notifications", { userId, msg, fromId: auth.currentUser?.uid, read: false });
export const days = (f, t) => Math.round((new Date(t) - new Date(f)) / 864e5) + 1;

// today's date (or +offset days) as YYYY-MM-DD in local time
export const localDate = (off = 0) =>
  new Date(Date.now() + off * 864e5 - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

// Double-booking check: true if dates overlap an accepted/paid/completed booking
export const clash = (eqId, f, t) =>
  list("bookings").some(
    (b) => b.equipmentId === eqId && ["accepted", "paid", "completed"].includes(b.status) && f <= b.to && t >= b.from
  );

export const rating = (id) => {
  const r = list("reviews").filter((x) => x.toId === id);
  return r.length ? (r.reduce((a, b) => a + b.stars, 0) / r.length).toFixed(1) : "New";
};

// Map helpers
export const PUNE = { lat: 18.5204, lng: 73.8567 };
export const dist = (a, b) => {
  if (!a || !b || a.lat == null || b.lat == null) return 0;
  const R = 6371, t = (x) => (x * Math.PI) / 180;
  const dLa = t(b.lat - a.lat), dLo = t(b.lng - a.lng);
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(dLo / 2) ** 2;
  return Math.round(R * 2 * Math.asin(Math.sqrt(h)) * 10) / 10;
};

// Day-before reminders for farmer and owner
export const runReminders = async (uid) => {
  const tm = localDate(1);
  const reminders = list("bookings").flatMap((booking) => {
    if (!["accepted", "paid"].includes(booking.status) || booking.from !== tm) return [];
    if (booking.farmerId === uid && !booking.remF) return [{ booking, field: "remF", msg: `Reminder: your rental of ${booking.equipName} starts tomorrow (${booking.from})` }];
    if (booking.ownerId === uid && !booking.remO) return [{ booking, field: "remO", msg: `Reminder: ${booking.equipName} is rented by ${booking.farmerName} from tomorrow (${booking.from})` }];
    return [];
  });
  await Promise.all(reminders.map(async ({ booking, field, msg }) => {
    const sent = await runTransaction(firestore, async (transaction) => {
      const ref = doc(firestore, "bookings", booking.id);
      const snapshot = await transaction.get(ref);
      const current = snapshot.data();
      if (!current || current[field] || current.from !== tm || !["accepted", "paid"].includes(current.status)) return false;
      transaction.update(ref, { [field]: true });
      return true;
    });
    if (sent) await notify(uid, msg);
  }));
};

const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const printReceipt = (b) => {
  const w = window.open("", "_blank", "width=600,height=700");
  if (!w) return alert("Please allow pop-ups to print the receipt");
  w.document.write(`<html><body style="font-family:Segoe UI,sans-serif;padding:32px">
  <h2>CropRent - Payment Receipt</h2><p>Receipt #${esc(b.id.toUpperCase())}</p><hr>
  <p>Equipment: <b>${esc(b.equipName)}</b></p><p>Farmer: ${esc(b.farmerName)}</p>
  <p>Dates: ${esc(b.from)} to ${esc(b.to)} (${b.days} day(s))</p>
  <p>Rental charges: Rs ${b.total}</p><p>Security deposit: Rs ${b.deposit}</p>
  <h3>Total paid: Rs ${b.total + b.deposit}</h3><p>Status: ${esc(b.status)}</p><hr>
  <small>Test-mode payment. Generated by CropRent.</small></body></html>`);
  w.document.close();
  w.print();
};