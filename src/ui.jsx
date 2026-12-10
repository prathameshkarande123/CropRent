import { useEffect, useState } from "react";

export const ICON = { Tractor: "🚜", Drone: "🛸", Sprayer: "💧", Harvester: "🌾", Other: "🔧" };
export const TYPES = Object.keys(ICON);

export const inp =
  "w-full rounded-lg border border-[#cbdac0] bg-white px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 shadow-[inset_0_1px_2px_rgba(31,73,49,.03)] transition duration-200 focus:border-[#287758] focus:outline-none focus:ring-4 focus:ring-[#287758]/10";
export const btn =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-[#176b48] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(23,107,72,.75)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#11593b] hover:shadow-[0_14px_28px_-12px_rgba(23,107,72,.75)] active:translate-y-0 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-60";
export const btnBlue =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(37,99,235,.65)] transition duration-200 hover:-translate-y-0.5 hover:bg-blue-700 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-60";
export const btnRed =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-red-500 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_-12px_rgba(239,68,68,.55)] transition duration-200 hover:-translate-y-0.5 hover:bg-red-600 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-60";
export const btnGray =
  "inline-flex items-center justify-center rounded-lg border border-[#cbdac0] bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-[#aebfa2] hover:bg-[#f7faf3] active:scale-[.98]";

export const Spinner = () => <span className="spinner" />;

export const Card = ({ children, className = "" }) => (
  <div className={"card-hover animate-up rounded-xl border border-[#dce6d2] bg-white/95 p-5 shadow-[0_14px_38px_-24px_rgba(31,73,49,.52)] " + className}>{children}</div>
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
  <Card className="relative flex min-h-28 items-center gap-4 overflow-hidden">
    <div className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-[#176b48] to-[#8eb36a]" />
    <div className={"flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl shadow-sm " + tones[tone]}>{icon}</div>
    <div className="min-w-0">
      <p className="truncate text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900"><CountUp value={value} /></p>
    </div>
  </Card>
);

export const Tabs = ({ tabs, tab, setTab }) => (
  <div className="mb-5 flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl border border-[#dce6d2] bg-white/90 p-1.5 shadow-[0_8px_24px_-18px_rgba(31,73,49,.45)] backdrop-blur-xl">
    {tabs.map((t) => (
      <button
        key={t}
        onClick={() => setTab(t)}
        className={
          "whitespace-nowrap rounded-lg px-4 py-2.5 text-sm font-semibold transition " +
          (tab === t ? "bg-[#1f6b4a] text-white shadow-[0_8px_18px_-10px_rgba(31,107,74,.8)]" : "text-slate-600 hover:bg-[#edf3e7] hover:text-[#17593d]")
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
    <h2 className="text-xl font-bold tracking-tight text-slate-900">{children}</h2>
    {sub && <p className="mt-1 text-sm text-slate-500">{sub}</p>}
  </div>
);

export const PageBanner = ({ title, sub, eyebrow, action }) => (
  <div className="operational-banner relative mb-5 overflow-hidden rounded-xl px-5 py-5 text-white shadow-[0_16px_30px_-22px_rgba(18,60,45,.8)]">
    <div className="field-contours absolute inset-0 opacity-20" aria-hidden="true" />
    <div className="relative flex flex-wrap items-end justify-between gap-3">
      <div>
        {eyebrow && <p className="mb-1 text-xs font-bold uppercase tracking-wide text-[#dce8d4]">{eyebrow}</p>}
        <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h2>
        {sub && <p className="mt-1 text-sm text-[#edf4e8]">{sub}</p>}
      </div>
      {action}
    </div>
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
  <div className="grid min-h-screen lg:grid-cols-[46%_54%]">
    <div className="auth-hero relative hidden flex-col justify-between overflow-hidden p-12 text-white lg:flex">
      <div className="field-contours absolute inset-0 opacity-30" aria-hidden="true" />
      <span className="float absolute left-10 top-1/4 text-6xl opacity-20">🚜</span>
      <span className="float absolute right-16 top-1/3 text-5xl opacity-20" style={{ animationDelay: "1s" }}>🛸</span>
      <span className="float absolute bottom-24 right-24 text-6xl opacity-20" style={{ animationDelay: "2s" }}>🌾</span>
      <div className="relative flex items-center gap-3 text-2xl font-bold"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#9abe45] text-lg text-[#123c2d] shadow-lg">🌾</span><span>CropRent</span></div>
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
    <div className="relative flex items-center justify-center overflow-hidden bg-[#f3f6ea] p-6">
      <div className="field-contours absolute inset-0 opacity-45" aria-hidden="true" />
      <div className="relative animate-pop w-full max-w-md rounded-2xl border border-[#dde6d3] bg-white/95 p-8 shadow-[0_24px_60px_-28px_rgba(31,73,49,.55)] backdrop-blur">
        <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
        <p className="mb-6 text-sm text-slate-500">{sub}</p>
        {children}
      </div>
    </div>
  </div>
);