import { useEffect, useState } from "react";
import { list, add, upd, notify, users, days, clash, rating, dist, PUNE, localDate, runReminders, printReceipt } from "../db";
import { Tabs, Badge, Card, Stat, Empty, Title, PageBanner, TYPES, inp, btn, btnBlue, btnRed, btnGray } from "../ui";
import EqImg from "../components/EqImg";
import MapView from "../components/MapView";

const BLOCKING = ["accepted", "paid", "completed"];

export default function Farmer({ uid, me }) {
  const [tab, setTab] = useState("Find Equipment");
  const [view, setView] = useState("List");
  const [, r] = useState(0);
  const re = () => r((x) => x + 1);
  const [q, setQ] = useState("");
  const [type, setType] = useState("All");
  const [max, setMax] = useState("");
  const [maxKm, setMaxKm] = useState("");
  const [loc, setLoc] = useState(PUNE);
  const [sel, setSel] = useState(null);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [msg, setMsg] = useState("");
  const [draft, setDraft] = useState({});
  const U = users();
  const today = localDate();

  // refresh every 2 seconds + day-before reminders
  useEffect(() => {
    const t = setInterval(() => { runReminders(uid); re(); }, 2000);
    return () => clearInterval(t);
  }, [uid]);

  const useMyLocation = () =>
    navigator.geolocation
      ? navigator.geolocation.getCurrentPosition(
          (p) => setLoc({ lat: p.coords.latitude, lng: p.coords.longitude }),
          () => alert("Location not available. Showing distances from Pune.")
        )
      : alert("Location not supported in this browser");

  const eq = list("equipment")
    .filter(
      (e) =>
        e.available &&
        U[e.ownerId]?.verified &&
        (type === "All" || e.type === type) &&
        (!max || e.price <= +max) &&
        (e.name + " " + e.location).toLowerCase().includes(q.toLowerCase())
    )
    .map((e) => ({ ...e, km: e.lat != null ? dist(loc, e) : e.distance || 0 }))
    .filter((e) => !maxKm || e.km <= +maxKm)
    .sort((a, b) => a.km - b.km);

  const mine = list("bookings").filter((b) => b.farmerId === uid).reverse();
  const reviews = list("reviews");
  const bookedList = (id) =>
    list("bookings").filter((b) => b.equipmentId === id && BLOCKING.includes(b.status) && b.to >= today).sort((a, b) => (a.from > b.from ? 1 : -1));
  const isNow = (bl) => bl.some((b) => b.from <= today && b.to >= today);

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
  const cancel = (b) => {
    if (!window.confirm("Cancel this booking?")) return;
    upd("bookings", b.id, { status: "cancelled", proposal: null });
    notify(b.ownerId, `${b.farmerName} cancelled the booking for ${b.equipName}`);
    re();
  };
  const acceptNew = (b) => {
    const { from: f, to: t } = b.proposal;
    if (clash(b.equipmentId, f, t)) return alert("These dates are no longer free.");
    const d = days(f, t);
    const total = Math.round((b.total / b.days) * d);
    upd("bookings", b.id, { from: f, to: t, days: d, total, deposit: Math.round(total * 0.2), status: "accepted", proposal: null });
    notify(b.ownerId, `${b.farmerName} accepted the new dates for ${b.equipName}`);
    re();
  };
  const review = (b) => {
    const x = { stars: 5, text: "", ...draft[b.id] };
    add("reviews", { bookingId: b.id, fromId: uid, fromName: me.name, toId: b.ownerId, stars: +x.stars, text: x.text });
    notify(b.ownerId, `${me.name} rated you ${x.stars}/5`);
    re();
  };
  const report = (e) => {
    const reason = window.prompt("Why are you reporting this listing?");
    if (!reason) return;
    add("reports", { equipmentId: e.id, equipName: e.name, ownerId: e.ownerId, reporterId: uid, reporterName: me.name, reason, status: "open" });
    alert("Report sent to the admin. Thank you.");
  };

  const markers = [
    { id: "me", lat: loc.lat, lng: loc.lng, color: "#2563eb", r: 8, label: "Your location" },
    ...eq.filter((e) => e.lat != null).map((e) => ({
      id: e.id, lat: e.lat, lng: e.lng,
      color: isNow(bookedList(e.id)) ? "#dc2626" : "#059669",
      label: `${e.name} · Rs ${e.price}/day · ${e.km} km`,
    })),
  ];

  return (
    <>
      <Tabs tabs={["Find Equipment", "My Bookings", "Dashboard"]} tab={tab} setTab={setTab} />

      {tab === "Find Equipment" && (
        <>
          <PageBanner title="Find Farm Equipment" sub="Browse verified machines, harvesters, drones and tools near your farm" eyebrow="Marketplace" action={<span className="rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur">Nearest-first district search</span>} />
          <Card className="mb-6">
            <div className="grid gap-3 md:grid-cols-4">
              <input className={inp} placeholder="🔍 Search name or location" value={q} onChange={(e) => setQ(e.target.value)} />
              <select className={inp} value={type} onChange={(e) => setType(e.target.value)}>
                <option>All</option>
                {TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
              <input className={inp} type="number" placeholder="Max price per day (Rs)" value={max} onChange={(e) => setMax(e.target.value)} />
              <input className={inp} type="number" placeholder="Within distance (km)" value={maxKm} onChange={(e) => setMaxKm(e.target.value)} />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button onClick={useMyLocation} className={btnGray}>📍 Use my location</button>
              <button onClick={() => setView("List")} className={view === "List" ? btn : btnGray}>List view</button>
              <button onClick={() => setView("Map")} className={view === "Map" ? btn : btnGray}>Map view</button>
              <span className="text-xs text-slate-500">Distances are from {loc === PUNE ? "Pune (default)" : "your location"}</span>
            </div>
          </Card>

          <Title sub="Nearest equipment is shown first">{eq.length} equipment found</Title>

          {view === "Map" && (
            <div className="mb-6">
              <MapView key={loc.lat + "," + loc.lng} center={loc} markers={markers} />
              <p className="mt-2 text-xs text-slate-500">🔵 You · 🟢 Available · 🔴 Booked now</p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {eq.map((e) => {
              const booked = bookedList(e.id);
              const now = isNow(booked);
              const clashing = sel === e.id && from && to && to >= from && clash(e.id, from, to);
              const eqReviews = reviews.filter((x) => x.toId === e.ownerId).slice(-2).reverse();
              return (
                <Card key={e.id} className={now ? "opacity-80" : ""}>
                  <div className="flex gap-4">
                    <EqImg e={e} gray={now} />
                    <div className="flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-slate-900">{e.name}</p>
                          <p className="text-sm text-slate-500">{e.type} · 📍 {e.location} · {e.km} km away</p>
                        </div>
                        <p className="text-right text-lg font-bold text-emerald-700">
                          Rs {e.price}<span className="text-xs font-normal text-slate-500">/day</span>
                        </p>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">Owner: {U[e.ownerId]?.name} · ⭐ {rating(e.ownerId)}</p>
                      {now ? (
                        <span className="mt-2 inline-block rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">🔴 Booked now</span>
                      ) : booked.length ? (
                        <span className="mt-2 inline-block rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">🟠 Booked on some dates</span>
                      ) : (
                        <span className="mt-2 inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">🟢 Available</span>
                      )}
                    </div>
                  </div>

                  {booked.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {booked.map((b) => (
                        <span key={b.id} className="rounded-md bg-red-50 px-2 py-1 text-xs text-red-700">Booked: {b.from} → {b.to}</span>
                      ))}
                    </div>
                  )}

                  {eqReviews.length > 0 && (
                    <div className="mt-3 space-y-1 rounded-lg bg-slate-50 p-3">
                      {eqReviews.map((x) => (
                        <p key={x.id} className="text-xs text-slate-600">
                          {"⭐".repeat(x.stars)} <b>{x.fromName || "Farmer"}</b>{x.text ? ": " + x.text : ""}
                        </p>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => { setSel(sel === e.id ? null : e.id); setMsg(""); setFrom(""); setTo(""); }}
                      className={btn + " flex-1"}
                    >
                      {sel === e.id ? "Close" : now ? "Book other dates" : "Book now"}
                    </button>
                    <button onClick={() => report(e)} className={btnGray} title="Report this listing">🚩</button>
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
                        <p className="mt-3 rounded-lg bg-red-50 p-2 text-sm font-medium text-red-700">❌ Already booked for these dates. Please choose other dates.</p>
                      )}
                      {from && to && to >= from && !clashing && (
                        <p className="mt-3 text-sm text-slate-700">
                          ✅ Available · {days(from, to)} day(s) × Rs {e.price} = <b>Rs {days(from, to) * e.price}</b> + deposit Rs {Math.round(days(from, to) * e.price * 0.2)}
                        </p>
                      )}
                      {msg && <p className="mt-2 text-sm text-red-600">{msg}</p>}
                      <button onClick={() => book(e)} disabled={clashing} className={btnBlue + " mt-3 w-full"}>Send booking request</button>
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
        <>
          <PageBanner title="My Bookings" sub="Track approval, payment, rental progress and completed rentals" eyebrow="Bookings" action={<span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur">{mine.length} bookings total</span>} />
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

                {b.status === "pending" && <p className="mt-3 text-sm text-amber-700">Waiting for the owner to respond.</p>}

                {b.status === "reschedule" && b.proposal && (
                  <div className="mt-3 rounded-lg bg-blue-50 p-3 text-sm text-blue-800">
                    The owner proposed new dates: <b>{b.proposal.from} → {b.proposal.to}</b>
                    <div className="mt-2 flex gap-2">
                      <button onClick={() => acceptNew(b)} className={btn}>Accept new dates</button>
                      <button onClick={() => cancel(b)} className={btnRed}>Decline &amp; cancel</button>
                    </div>
                  </div>
                )}

                {b.status === "accepted" && (
                  <button onClick={() => pay(b)} className={btn + " mt-3"}>Pay Rs {b.total + b.deposit} (Razorpay test mode)</button>
                )}
                {b.status === "paid" && (
                  <p className="mt-3 rounded-lg bg-purple-50 p-3 text-sm text-purple-800">
                    Payment received · Receipt #{b.id.toUpperCase()} · Held until the rental is completed.
                  </p>
                )}

                <div className="mt-3 flex flex-wrap gap-2">
                  {["pending", "accepted"].includes(b.status) && <button onClick={() => cancel(b)} className={btnRed}>Cancel booking</button>}
                  {["paid", "completed"].includes(b.status) && <button onClick={() => printReceipt(b)} className={btnGray}>🧾 Print receipt</button>}
                </div>

                {b.status === "completed" && !done && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <select className={inp + " !w-24"} onChange={(e) => setDraft({ ...draft, [b.id]: { ...draft[b.id], stars: e.target.value } })}>
                      {[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}
                    </select>
                    <input className={inp + " flex-1"} placeholder="Write a review" onChange={(e) => setDraft({ ...draft, [b.id]: { ...draft[b.id], text: e.target.value } })} />
                    <button onClick={() => review(b)} className={btn}>Submit review</button>
                  </div>
                )}
                {done && <p className="mt-3 text-sm text-emerald-700">✔ Review submitted</p>}
              </Card>
            );
          })}
          {!mine.length && <Empty text="You have no bookings yet." />}
          </div>
        </>
      )}

      {tab === "Dashboard" && (
        <>
          <PageBanner title="Farmer Dashboard" sub="Summary of your rental activity, active requests and spending" eyebrow="Dashboard" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat label="Total bookings" value={mine.length} icon="📋" tone="blue" />
            <Stat label="Pending / active" value={mine.filter((b) => ["pending", "accepted", "paid", "reschedule"].includes(b.status)).length} icon="⏳" tone="amber" />
            <Stat label="Total spent (Rs)" value={mine.filter((b) => ["paid", "completed"].includes(b.status)).reduce((a, b) => a + b.total, 0)} icon="💰" tone="green" />
            <Stat label="Current booking status" value={mine[0]?.status || "No booking"} icon="🛡️" tone="purple" />
          </div>
        </>
      )}
    </>
  );
}