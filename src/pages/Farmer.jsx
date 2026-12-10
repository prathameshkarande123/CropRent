import { useEffect, useState } from "react";
import { list, add, upd, notify, users, days, clash, rating } from "../db";
import { Tabs, Badge, Card, Stat, Empty, Title, ICON, TYPES, inp, btn, btnBlue } from "../ui";

const BLOCKING = ["accepted", "paid", "completed"];
const todayStr = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export default function Farmer({ uid, me }) {
  const [tab, setTab] = useState("Find Equipment");
  const [, r] = useState(0);
  const re = () => r((x) => x + 1);
  const [q, setQ] = useState("");
  const [type, setType] = useState("All");
  const [max, setMax] = useState("");
  const [km, setKm] = useState("");
  const [sel, setSel] = useState(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [msg, setMsg] = useState("");
  const [sort, setSort] = useState("nearest");
  const [savedOnly, setSavedOnly] = useState(false);
  const [saved, setSaved] = useState(() => JSON.parse(localStorage.getItem(`croprent_saved_${uid}`) || "[]"));
  const toggleSaved = (id) => setSaved((old) => { const next = old.includes(id) ? old.filter((x) => x !== id) : [...old, id]; localStorage.setItem(`croprent_saved_${uid}`, JSON.stringify(next)); return next; });
  const [rv, setRv] = useState({});
  const U = users();
  const today = todayStr();

  // refresh every 2 seconds so new bookings by others show up automatically
  useEffect(() => {
    const t = setInterval(re, 2000);
    return () => clearInterval(t);
  }, []);

  const eq = list("equipment")
    .filter(
      (e) =>
        e.available &&
        U[e.ownerId]?.verified &&
        (type === "All" || e.type === type) &&
        (!max || e.price <= +max) &&
        (!km || e.distance <= +km) &&
        (e.name + " " + e.location).toLowerCase().includes(q.toLowerCase())
    )
    .filter((e) => !savedOnly || saved.includes(e.id))
    .sort((a, b) => sort === "price-low" ? a.price - b.price : sort === "price-high" ? b.price - a.price : sort === "rating" ? Number(rating(b.ownerId) || 0) - Number(rating(a.ownerId) || 0) : a.distance - b.distance);
  const mine = list("bookings").filter((b) => b.farmerId === uid).reverse();
  const reviews = list("reviews");

  const book = (e) => {
    if (!from || !to || to < from) return setMsg("Please choose valid dates");
    if (clash(e.id, from, to)) return setMsg("Already booked for these dates. Pick other dates.");
    const d = days(from, to);
    const total = d * e.price;
    add("bookings", {
      equipmentId: e.id, equipName: e.name, ownerId: e.ownerId, farmerId: uid, farmerName: me.name,
      from, to, days: d, total, deposit: Math.round(total * 0.2), status: "pending",
    });
    notify(e.ownerId, `New booking request from ${me.name} for ${e.name}`);
    setSel(null); setMsg(""); setFrom(""); setTo(""); setTab("My Bookings"); re();
  };
  const pay = (b) => {
    upd("bookings", b.id, { status: "paid", paidAt: Date.now() });
    notify(b.ownerId, `${b.farmerName} paid Rs ${b.total + b.deposit} for ${b.equipName}`);
    re();
  };
  const review = (b) => {
    const x = { stars: 5, text: "", ...rv[b.id] };
    add("reviews", { bookingId: b.id, fromId: uid, toId: b.ownerId, stars: +x.stars, text: x.text });
    notify(b.ownerId, `${me.name} rated you ${x.stars}/5`);
    re();
  };

  return (
    <>
      <Tabs tabs={["Find Equipment", "My Bookings", "Dashboard"]} tab={tab} setTab={setTab} />

      {tab === "Find Equipment" && (
        <>
          <Card className="mb-6">
            <div className="grid gap-3 md:grid-cols-4">
              <input className={inp} placeholder="🔍 Search name or location" value={q} onChange={(e) => setQ(e.target.value)} />
              <select className={inp} value={type} onChange={(e) => setType(e.target.value)}>
                <option>All</option>
                {TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
              <input className={inp} type="number" placeholder="Max price per day (Rs)" value={max} onChange={(e) => setMax(e.target.value)} />
              <input className={inp} type="number" min="0" placeholder="Within distance (km)" value={km} onChange={(e) => setKm(e.target.value)} />
              <select className={inp} value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="nearest">Sort: Nearest first</option><option value="price-low">Price: Low to high</option><option value="price-high">Price: High to low</option><option value="rating">Owner rating</option>
              </select>
              <button type="button" onClick={() => setSavedOnly(!savedOnly)} className={savedOnly ? btn : "rounded-lg border border-emerald-600 px-3 py-2 text-sm font-medium text-emerald-700"}>{savedOnly ? "♥ Saved equipment" : "♡ Show saved"}</button>
            </div>
          </Card>
          <Title sub="Nearest equipment is shown first">{eq.length} equipment found</Title>

          <div className="grid gap-4 md:grid-cols-2">
            {eq.map((e) => {
              // upcoming or current confirmed bookings for this equipment
              const booked = list("bookings")
                .filter((b) => b.equipmentId === e.id && BLOCKING.includes(b.status) && b.to >= today)
                .sort((a, b) => (a.from > b.from ? 1 : -1));
              const bookedNow = booked.some((b) => b.from <= today && b.to >= today);
              const clashing = sel === e.id && from && to && to >= from && clash(e.id, from, to);

              return (
                <Card key={e.id} className={bookedNow ? "opacity-80" : ""}>
                  <div className="flex gap-4">
                    <div className={"relative flex h-16 w-16 shrink-0 items-center justify-center rounded-xl text-3xl " + (bookedNow ? "bg-red-50 grayscale" : "bg-emerald-50")}>
                      {ICON[e.type]}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-slate-900">{e.name}</p>
                          <p className="text-sm text-slate-500">{e.type} · 📍 {e.location} · {e.distance} km away</p>
                        </div>
                        <p className="text-right text-lg font-bold text-emerald-700">
                          Rs {e.price}<span className="text-xs font-normal text-slate-500">/day</span>
                        </p>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">Owner: {U[e.ownerId]?.name} · ⭐ {rating(e.ownerId)}</p>
                      {e.description && <p className="mt-2 text-sm text-slate-600">{e.description}</p>}
                      {e.condition && <p className="mt-1 text-xs text-slate-500">Condition: {e.condition}</p>}

                      {bookedNow && (
                        <span className="mt-2 inline-block rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">🔴 Booked now</span>
                      )}
                      {!bookedNow && booked.length > 0 && (
                        <span className="mt-2 inline-block rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">🟠 Booked on some dates</span>
                      )}
                      {!bookedNow && booked.length === 0 && (
                        <span className="mt-2 inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">🟢 Available</span>
                      )}
                    </div>
                  </div>

                  {booked.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {booked.map((b) => (
                        <span key={b.id} className="rounded-md bg-red-50 px-2 py-1 text-xs text-red-700">
                          Booked: {b.from} → {b.to}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 flex gap-2">
                  <button type="button" onClick={() => toggleSaved(e.id)} className="rounded-lg border border-rose-200 px-4 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50">{saved.includes(e.id) ? "♥ Saved" : "♡ Save"}</button>
                  <button
                    onClick={() => { setSel(sel === e.id ? null : e.id); setMsg(""); setFrom(""); setTo(""); }}
                    className={btn + " flex-1"}
                  >
                    {sel === e.id ? "Close" : bookedNow ? "Book other dates" : "Book now"}
                  </button>
                  </div>

                  {sel === e.id && (
                    <div className="animate-pop mt-4 rounded-xl bg-slate-50 p-4">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs text-slate-500">From</label>
                          <input type="date" min={today} className={inp} value={from} onChange={(x) => setFrom(x.target.value)} />
                        </div>
                        <div>
                          <label className="text-xs text-slate-500">To</label>
                          <input type="date" min={from || today} className={inp} value={to} onChange={(x) => setTo(x.target.value)} />
                        </div>
                      </div>

                      {clashing && (
                        <p className="mt-3 rounded-lg bg-red-50 p-2 text-sm font-medium text-red-700">
                          ❌ Already booked for these dates. Please choose other dates.
                        </p>
                      )}
                      {from && to && to >= from && !clashing && (
                        <p className="mt-3 text-sm text-slate-700">
                          ✅ Available · {days(from, to)} day(s) × Rs {e.price} = <b>Rs {days(from, to) * e.price}</b> + deposit Rs {Math.round(days(from, to) * e.price * 0.2)}
                        </p>
                      )}
                      {msg && <p className="mt-2 text-sm text-red-600">{msg}</p>}
                      <button onClick={() => book(e)} disabled={clashing} className={btnBlue + " mt-3 w-full"}>
                        Send booking request
                      </button>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
          {!eq.length && <Empty icon="🚜" text="No equipment found. Try changing your filters." />}
        </>
      )}

      {tab === "My Bookings" && (
        <div className="space-y-4">
          {mine.map((b) => {
            const done = reviews.some((x) => x.bookingId === b.id && x.fromId === uid);
            return (
              <Card key={b.id}>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-slate-900">{b.equipName}</p>
                    <p className="text-sm text-slate-500">📅 {b.from} → {b.to} ({b.days} day{b.days > 1 ? "s" : ""})</p>
                    <p className="text-sm text-slate-600">Rental Rs {b.total} + deposit Rs {b.deposit}</p>
                  </div>
                  <Badge s={b.status} />
                </div>
                {b.status === "pending" && <div className="mt-3 flex items-center justify-between gap-3"><p className="text-sm text-amber-700">Waiting for the owner to respond.</p><button onClick={() => { if (window.confirm("Cancel this booking request?")) { upd("bookings", b.id, { status: "cancelled" }); notify(b.ownerId, `Booking request for ${b.equipName} was cancelled`); re(); } }} className="rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50">Cancel request</button></div>}
                {b.status === "accepted" && (
                  <button onClick={() => pay(b)} className={btn + " mt-3"}>Pay Rs {b.total + b.deposit} (Razorpay test mode)</button>
                )}
                {b.status === "paid" && (
                  <p className="mt-3 rounded-lg bg-purple-50 p-3 text-sm text-purple-800">
                    Payment received · Receipt #{b.id.toUpperCase()} · Held until the rental is completed.
                  </p>
                )}
                {b.status === "completed" && !done && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <select className={inp + " !w-24"} onChange={(e) => setRv({ ...rv, [b.id]: { ...rv[b.id], stars: e.target.value } })}>
                      {[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}
                    </select>
                    <input className={inp + " flex-1"} placeholder="Write a review" onChange={(e) => setRv({ ...rv, [b.id]: { ...rv[b.id], text: e.target.value } })} />
                    <button onClick={() => review(b)} className={btn}>Submit review</button>
                  </div>
                )}
                {done && <p className="mt-3 text-sm text-emerald-700">✔ Review submitted</p>}
              </Card>
            );
          })}
          {!mine.length && <Empty text="You have no bookings yet." />}
        </div>
      )}

      {tab === "Dashboard" && (
        <div className="grid gap-4 md:grid-cols-3">
          <Stat label="Total bookings" value={mine.length} icon="📋" tone="blue" />
          <Stat label="Pending / active" value={mine.filter((b) => ["pending", "accepted", "paid"].includes(b.status)).length} icon="⏳" tone="amber" />
          <Stat label="Total spent (Rs)" value={mine.filter((b) => ["paid", "completed"].includes(b.status)).reduce((a, b) => a + b.total, 0)} icon="💰" tone="green" />
        </div>
      )}
    </>
  );
}