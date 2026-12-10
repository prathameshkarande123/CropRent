import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "./firebase";
import { getUser, initializeData, list, subscribe, stopDataSync, upd } from "./db";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Farmer from "./pages/Farmer";
import Owner from "./pages/Owner";
import Admin from "./pages/Admin";

const roleName = { farmer: "Farmer", owner: "Equipment Owner", admin: "Administrator" };

function Shell({ me, uid, children }) {
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const [, tick] = useState(0);
  // refresh notification count every 2 seconds
  useEffect(() => {
    const t = setInterval(() => tick((x) => x + 1), 2000);
    return () => clearInterval(t);
  }, []);
  const notes = list("notifications").filter((n) => n.userId === uid).reverse();

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-[#f3f6ea] text-slate-900">
      <div className="pointer-events-none fixed inset-0 z-0 opacity-60" aria-hidden="true">
        <div className="field-contours absolute inset-0" />
      </div>
      <header className="sticky top-0 z-30 border-b border-white/60 bg-[#f7f9f1]/92 shadow-[0_8px_24px_-18px_rgba(31,73,49,.45)] backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#176b48] text-lg shadow-md">🌾</span>
            <div className="leading-tight"><span className="block text-base font-bold text-[#123c2d]">CropRent</span><span className="hidden text-[10px] font-semibold text-slate-500 sm:block">Rural Machinery Network</span></div>
            <span className="hidden rounded-full bg-[#e8f1df] px-3 py-1 text-xs font-semibold text-[#176b48] md:inline">{roleName[me.role]}</span>
          </div>
          <div className="relative flex items-center gap-2 sm:gap-4">
            <button onClick={() => setOpen(!open)} className="relative rounded-full p-2 transition hover:bg-slate-100" aria-label="Notifications">
              🔔
              {notes.some((n) => !n.read) && (
                <span className="animate-pop absolute -right-1 -top-1 rounded-full bg-red-500 px-1.5 text-xs text-white">{notes.filter((n) => !n.read).length}</span>
              )}
            </button>
            {open && (
              <div className="animate-pop absolute right-0 top-12 z-30 max-h-72 w-80 overflow-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
                <div className="flex items-center justify-between px-2 py-1">
                  <p className="text-sm font-semibold">Notifications</p>
                  <button
                    onClick={() => { notes.filter((n) => !n.read).forEach((n) => upd("notifications", n.id, { read: true })); tick((x) => x + 1); }}
                    className="text-xs font-medium text-emerald-700"
                  >
                    Mark all read
                  </button>
                </div>
                {notes.length ? (
                  notes.map((n) => (
                    <p key={n.id} className={`rounded-lg px-2 py-2 text-sm hover:bg-slate-50 ${n.read ? "text-slate-500" : "bg-emerald-50 font-medium text-slate-800"}`}>
                      {n.msg}
                      <span className="mt-1 block text-[10px] text-slate-400">{new Date(n.created).toLocaleString()}</span>
                    </p>
                  ))
                ) : (
                  <p className="px-2 py-3 text-sm text-slate-500">No notifications</p>
                )}
              </div>
            )}
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 to-lime-500 font-semibold text-white">
                {me.name[0]?.toUpperCase()}
              </div>
              <span className="hidden text-sm font-medium sm:block">{me.name}</span>
            </div>
            <button
              onClick={async () => { await signOut(auth); nav("/login"); }}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm transition hover:bg-slate-50 active:scale-95"
            >
              Logout
            </button>
          </div>
        </div>
      </header>
      <main className="relative z-10 animate-up mx-auto max-w-6xl p-4 sm:p-6">{children}</main>
    </div>
  );
}

function Guard({ role, children }) {
  const [st, setSt] = useState({ l: true });
  useEffect(() => {
    let active = true;
    let request = 0;
    const unsubscribeData = subscribe(() => {
      setSt((current) => current.u ? { ...current, me: getUser(current.u.uid) } : current);
    });
    const unsubscribeAuth = onAuthStateChanged(auth, async (u) => {
      const currentRequest = ++request;
      if (!u) {
        stopDataSync();
        if (active) setSt({ l: false, u: null, me: null });
        return;
      }
      if (active) setSt({ l: true, u });
      try {
        const me = await initializeData(u.uid);
        if (active && currentRequest === request) setSt({ l: false, u, me });
      } catch (error) {
        console.error("Unable to load CropRent data", error);
        if (active && currentRequest === request) setSt({ l: false, u, me: null });
      }
    });
    return () => {
      active = false;
      request += 1;
      unsubscribeAuth();
      unsubscribeData();
      stopDataSync();
    };
  }, []);
  if (st.l)
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-200 border-t-emerald-600" />
      </div>
    );
  if (!st.u || !st.me || st.me.role !== role) return <Navigate to="/login" />;
  return (
    <Shell me={st.me} uid={st.u.uid}>
      {children(st.u.uid, st.me)}
    </Shell>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/farmer" element={<Guard role="farmer">{(u, m) => <Farmer uid={u} me={m} />}</Guard>} />
        <Route path="/owner" element={<Guard role="owner">{(u, m) => <Owner uid={u} me={m} />}</Guard>} />
        <Route path="/admin" element={<Guard role="admin">{() => <Admin />}</Guard>} />
      </Routes>
    </BrowserRouter>
  );
}