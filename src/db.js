const g = (k, d) => JSON.parse(localStorage.getItem(k) || d);
const s = (k, v) => localStorage.setItem(k, JSON.stringify(v));

export const users = () => g("users", "{}");
export const getUser = (id) => users()[id] || null;
export const setUser = (id, d) => {
  const u = users();
  const role = d.email === "admin@croprent.com" ? "admin" : d.role;
  u[id] = { ...d, role, verified: role !== "owner" };
  s("users", u);
};
export const patchUser = (id, d) => {
  const u = users();
  u[id] = { ...u[id], ...d };
  s("users", u);
};

export const list = (k) => g(k, "[]");
export const add = (k, o) =>
  s(k, [...list(k), { ...o, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), created: Date.now() }]);
export const upd = (k, id, d) => s(k, list(k).map((x) => (x.id === id ? { ...x, ...d } : x)));
export const del = (k, id) => s(k, list(k).filter((x) => x.id !== id));

export const notify = (userId, msg) => add("notifications", { userId, msg });
export const days = (f, t) => Math.round((new Date(t) - new Date(f)) / 864e5) + 1;

// Double-booking check: true if dates overlap an accepted/paid/completed booking
export const clash = (eqId, f, t) =>
  list("bookings").some(
    (b) => b.equipmentId === eqId && ["accepted", "paid", "completed"].includes(b.status) && f <= b.to && t >= b.from
  );

export const rating = (id) => {
  const r = list("reviews").filter((x) => x.toId === id);
  return r.length ? (r.reduce((a, b) => a + b.stars, 0) / r.length).toFixed(1) : "New";
};