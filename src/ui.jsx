import { useEffect, useState } from "react";

export const ICON = { Tractor: "🚜", Drone: "🛸", Sprayer: "💧", Harvester: "🌾", Other: "🔧" };
export const TYPES = Object.keys(ICON);

export const inp =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm placeholder-slate-400 transition focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500";
export const btn =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-md active:scale-95 disabled:opacity-60";
export const btnBlue = btn.replace("bg-emerald-600", "bg-blue-600").replace("hover:bg-emerald-700", "hover:bg-blue-700");
export const btnRed = btn.replace("bg-emerald-600", "bg-red-500").replace("hover:bg-emerald-700", "hover:bg-red-600");
export const btnGray =
  "inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 active:scale-95";

export const Spinner = () => <span className="spinner" />;

export const Card = ({ children, className = "" }) => (
  <div className={"card-hover animate-up rounded-2xl border border-slate-200 bg-white p-5 shadow-sm " + className}>{children}</div>
);

const tones = {
  green: "bg-emerald-100 text-emerald-700",
  blue: "bg-blue-100 text-blue-700",
  amber: "bg-amber-100 text-amber-700",
  purple: "bg-purple-100 text-purple-700",
};

function CountUp({ value }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const target = Number(value) || 0;
    if (Number.isNaN(Number(value))) return;
    let cur = 0;
    const step = Math.max(1, Math.ceil(target / 25));
    const t = setInterval(() => {
      cur += step;
      if (cur >= target) { cur = target; clearInterval(t); }
      setN(cur);
    }, 25);
    return () => clearInterval(t);
  }, [value]);
  return Number.isNaN(Number(value)) ? value : n;
}

export const Stat = ({ label, value, icon, tone = "green" }) => (
  <Card className="flex items-center gap-4">
    <div className={"flex h-12 w-12 items-center justify-center rounded-xl text-2xl " + tones[tone]}>{icon}</div>
    <div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-bold text-slate-900"><CountUp value={value} /></p>
    </div>
  </Card>
);

export const Tabs = ({ tabs, tab, setTab }) => (
  <div className="mb-6 flex gap-1 overflow-x-auto border-b border-slate-200">
    {tabs.map((t) => (
      <button
        key={t}
        onClick={() => setTab(t)}
        className={
          "-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition " +
          (tab === t ? "border-emerald-600 text-emerald-700" : "border-transparent text-slate-500 hover:text-slate-800")
        }
      >
        {t}
      </button>
    ))}
  </div>
);

const bc = {
  pending: "bg-amber-100 text-amber-800",
  accepted: "bg-blue-100 text-blue-800",
  paid: "bg-purple-100 text-purple-800",
  completed: "bg-emerald-100 text-emerald-800",
  rejected: "bg-red-100 text-red-800",
  cancelled: "bg-slate-100 text-slate-700",
};
export const Badge = ({ s }) => (
  <span className={"rounded-full px-3 py-1 text-xs font-semibold capitalize " + (bc[s] || "bg-slate-100 text-slate-700")}>{s}</span>
);

export const Bar = ({ label, v, max }) => (
  <div className="mb-2 flex items-center gap-3 text-sm">
    <span className="w-28 shrink-0 truncate capitalize text-slate-600">{label}</span>
    <div className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100">
      <div className="grow h-3 rounded-full bg-gradient-to-r from-emerald-500 to-lime-400" style={{ width: (max ? (v / max) * 100 : 0) + "%" }} />
    </div>
    <span className="w-16 text-right font-medium">{v}</span>
  </div>
);

export const Empty = ({ icon = "📭", text }) => (
  <div className="animate-up rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center text-slate-500">
    <div className="float mb-2 text-4xl">{icon}</div>
    {text}
  </div>
);

export const Title = ({ children, sub }) => (
  <div className="mb-5">
    <h2 className="text-xl font-bold text-slate-900">{children}</h2>
    {sub && <p className="text-sm text-slate-500">{sub}</p>}
  </div>
);

export function PasswordInput({ placeholder = "Password", onChange, name }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input name={name} type={show ? "text" : "password"} placeholder={placeholder} required onChange={onChange} className={inp + " pr-12"} />
      <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-2.5 text-sm text-slate-500 hover:text-slate-800">
        {show ? "Hide" : "Show"}
      </button>
    </div>
  );
}

export const AuthLayout = ({ title, sub, children }) => (
  <div className="grid min-h-screen lg:grid-cols-2">
    <div className="hero relative hidden flex-col justify-between overflow-hidden p-12 text-white lg:flex">
      <span className="float absolute left-10 top-1/4 text-6xl opacity-20">🚜</span>
      <span className="float absolute right-16 top-1/3 text-5xl opacity-20" style={{ animationDelay: "1s" }}>🛸</span>
      <span className="float absolute bottom-24 right-24 text-6xl opacity-20" style={{ animationDelay: "2s" }}>🌾</span>
      <div className="relative text-2xl font-bold">🌾 CropRent</div>
      <div className="relative animate-up">
        <h1 className="text-4xl font-bold leading-tight">
          Rent farm equipment.
          <br />
          Earn from idle machines.
        </h1>
        <p className="mt-4 max-w-md text-emerald-50">
          A trusted marketplace connecting farmers with nearby owners of tractors, drones and tools, with booking, payment and reviews in one place.
        </p>
        <ul className="mt-8 space-y-3 text-emerald-50">
          <li>✔ Search equipment by type, price and distance</li>
          <li>✔ Book dates with no double bookings</li>
          <li>✔ Transparent payments and reviews</li>
        </ul>
      </div>
      <p className="relative text-sm text-emerald-100">Smart Agricultural Equipment Rental Platform</p>
    </div>
    <div className="flex items-center justify-center bg-slate-50 p-6">
      <div className="animate-pop w-full max-w-md rounded-2xl bg-white p-8 shadow-xl">
        <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
        <p className="mb-6 text-sm text-slate-500">{sub}</p>
        {children}
      </div>
    </div>
  </div>
);