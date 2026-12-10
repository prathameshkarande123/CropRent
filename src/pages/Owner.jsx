import { useEffect, useState } from "react";
import { list, add, upd, del, notify, rating, days, clash, PUNE, runReminders } from "../db";
import { Tabs, Badge, Card, Stat, Bar, Empty, Title, PageBanner, TYPES, inp, btn, btnBlue, btnRed, btnGray } from "../ui";
import EqImg from "../components/EqImg";
import MapView from "../components/MapView";

const empty = { name: "", type: "Tractor", price: "", location: "", photo: "", lat: null, lng: null, available: true };

export default function Owner({ uid, me }) {
  const [tab, setTab] = useState("My Equipment");
  const [, r] = useState(0);
  const re = () => r((x) => x + 1);
  const [f, setF] = useState(empty);
  const [edit, setEdit] = useState(null);
  const [rs, setRs] = useState(null); // reschedule form: {id, from, to}

  useEffect(() => {
    const t = setInterval(() => { runReminders(uid); re(); }, 2000);
    return () => clearInterval(t);
  }, [uid]);

  const ch = (e) => {
    const { name, value, type, checked } = e.target;
    setF({ ...f, [name]: type === "checkbox" ? checked : value });
  };

  const eq = list("equipment").filter((e) => e.ownerId === uid);
  const bk = list("bookings").filter((b) => b.ownerId === uid).reverse();

  const save = (e) => {
    e.preventDefault();
    if (f.lat == null) return alert("Please click on the map to set the equipment location.");
    const d = { name: f.name, type: f.type, price: +f.price, location: f.location, photo: f.photo.trim(), lat: f.lat, lng: f.lng, available: f.available };
    edit ? upd("equipment", edit, d) : add("equipment", { ...d, ownerId: uid });
    setF(empty); setEdit(null); re();
  };

  const setSt = (b, status) => {
    upd("bookings", b.id, { status });
    notify(b.farmerId, `Your booking for ${b.equipName} is ${status}`);
    re();
  };
  const accept = (b) => {
    const c = list("bookings").some(
      (x) => x.id !== b.id && x.equipmentId === b.equipmentId && ["accepted", "paid", "completed"].includes(x.status) && b.from <= x.to && b.to >= x.from
    );
    if (c) return alert("These dates clash with another accepted booking.");
    setSt(b, "accepted");
  };
  const sendProposal = (b) => {
    if (!rs.from || !rs.to || rs.to < rs.from) return alert("Choose valid dates");
    if (clash(b.equipmentId, rs.from, rs.to)) return alert("Those dates are already booked.");
    upd("bookings", b.id, { status: "reschedule", proposal: { from: rs.from, to: rs.to } });
    notify(b.farmerId, `The owner proposed new dates for ${b.equipName}: ${rs.from} to ${rs.to}`);
    setRs(null); re();
  };

  const earn = bk.filter((b) => ["paid", "completed"].includes(b.status));
  const released = bk.filter((b) => b.status === "completed").reduce((a, b) => a + b.total, 0);
  const held = bk.filter((b) => b.status === "paid").reduce((a, b) => a + b.total, 0);
  const per = eq.map((e) => ({ n: e.name, v: earn.filter((b) => b.equipmentId === e.id).reduce((a, b) => a + b.total, 0) }));
  const pending = bk.filter((b) => b.status === "pending").length;
  const center = f.lat != null ? { lat: f.lat, lng: f.lng } : PUNE;

  return (
    <>
      {!me.verified && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          ⚠ Your account is awaiting admin verification. You can add equipment once you are approved.
        </div>
      )}
      <Tabs tabs={["My Equipment", "Booking Requests", "Earnings"]} tab={tab} setTab={setTab} />

      {tab === "My Equipment" && (
        <>
          <PageBanner title="My Equipment Fleet" sub="Add machinery, update availability and manage your listed fleet" eyebrow="Equipment" />
          {me.verified && (
            <div className="mb-6 grid gap-5 lg:grid-cols-[.95fr_1.05fr]">
            <Card>
              <Title sub="Fill in the details, click the map to set the location, then publish">{edit ? "Edit equipment" : "Add new equipment"}</Title>
              <form onSubmit={save} className="grid gap-3 md:grid-cols-3">
                <input name="name" value={f.name} onChange={ch} placeholder="Equipment name" required className={inp} />
                <select name="type" value={f.type} onChange={ch} className={inp}>
                  {TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
                <input name="price" type="number" value={f.price} onChange={ch} placeholder="Price per day (Rs)" required className={inp} />
                <input name="location" value={f.location} onChange={ch} placeholder="Village / location name" required className={inp} />
                <input name="photo" value={f.photo} onChange={ch} placeholder="Photo URL (optional)" className={inp + " md:col-span-1"} />
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="available" checked={f.available} onChange={ch} /> Available for rent
                </label>
                <div className="md:col-span-3">
                  <p className="mb-2 text-sm text-slate-600">
                    📍 {f.lat != null ? `Location set: ${f.lat.toFixed(4)}, ${f.lng.toFixed(4)}` : "Click on the map to set the equipment location"}
                  </p>
                  <MapView
                    center={center}
                    height={260}
                    onPick={(lat, lng) => setF((p) => ({ ...p, lat, lng }))}
                    markers={f.lat != null ? [{ id: "p", lat: f.lat, lng: f.lng, color: "#059669", label: "Equipment location" }] : []}
                  />
                </div>
                <button className={btn + " md:col-span-3"}>{edit ? "Update equipment" : "Add equipment"}</button>
                {edit && (
                  <button type="button" onClick={() => { setEdit(null); setF(empty); }} className={btnGray + " md:col-span-3"}>Cancel editing</button>
                )}
              </form>
            </Card>

            <div>
              <Title>My listings ({eq.length})</Title>
              <div className="grid gap-3">
            {eq.map((e) => (
              <Card key={e.id}>
                <div className="flex items-center gap-4">
                  <EqImg e={e} size={64} />
                  <div className="flex-1">
                    <p className="font-semibold">{e.name}</p>
                    <p className="text-sm text-slate-500">Rs {e.price}/day · {e.location}</p>
                    <span className={"text-xs font-semibold " + (e.available ? "text-emerald-600" : "text-red-500")}>
                      {e.available ? "● Available" : "● Unavailable"}
                    </span>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <button onClick={() => { setEdit(e.id); setF({ ...empty, ...e }); window.scrollTo(0, 0); }} className={btnBlue}>Edit</button>
                  <button onClick={() => { del("equipment", e.id); re(); }} className={btnRed}>Delete</button>
                </div>
              </Card>
            ))}
              </div>
              {!eq.length && <Empty icon="🚜" text="No equipment listed yet." />}
            </div>
            </div>
          )}
        </>
      )}

      {tab === "Booking Requests" && (
        <>
          <PageBanner title="Booking Requests" sub="Approve farmers, propose new dates and release completed payouts" eyebrow="Requests" />
          <div className="space-y-4">
          {bk.map((b) => (
            <Card key={b.id}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">{b.equipName}</p>
                  <p className="text-sm text-slate-500">Requested by {b.farmerName}</p>
                  <p className="text-sm text-slate-600">📅 {b.from} → {b.to} ({days(b.from, b.to)} day(s)) · Rs {b.total}</p>
                  {b.status === "reschedule" && b.proposal && (
                    <p className="mt-1 text-sm text-blue-700">Proposed: {b.proposal.from} → {b.proposal.to} (waiting for farmer)</p>
                  )}
                </div>
                <Badge s={b.status} />
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {b.status === "pending" && (
                  <>
                    <button onClick={() => accept(b)} className={btn}>Accept</button>
                    <button onClick={() => setSt(b, "rejected")} className={btnRed}>Reject</button>
                  </>
                )}
                {["pending", "accepted"].includes(b.status) && (
                  <button onClick={() => setRs({ id: b.id, from: "", to: "" })} className={btnGray}>📅 Reschedule</button>
                )}
                {b.status === "paid" && <button onClick={() => setSt(b, "completed")} className={btnBlue}>Mark completed &amp; release payout</button>}
              </div>

              {rs?.id === b.id && (
                <div className="animate-pop mt-3 flex flex-wrap items-end gap-2 rounded-xl bg-slate-50 p-3">
                  <div>
                    <label className="text-xs text-slate-500">New from</label>
                    <input type="date" className={inp} value={rs.from} onChange={(e) => setRs({ ...rs, from: e.target.value })} />
                  </div>
                  <div>
                    <label className="text-xs text-slate-500">New to</label>
                    <input type="date" className={inp} min={rs.from} value={rs.to} onChange={(e) => setRs({ ...rs, to: e.target.value })} />
                  </div>
                  <button onClick={() => sendProposal(b)} className={btnBlue}>Send proposal</button>
                  <button onClick={() => setRs(null)} className={btnGray}>Close</button>
                </div>
              )}
            </Card>
          ))}
          {!bk.length && <Empty text="No booking requests yet." />}
          </div>
        </>
      )}

      {tab === "Earnings" && (
        <>
          <PageBanner title="Owner Earnings" sub="Paid and completed rental revenue across your machinery" eyebrow="Earnings" />
          <div className="mb-6 grid gap-4 md:grid-cols-4">
            <Stat label="Released payout (Rs)" value={released} icon="💰" tone="green" />
            <Stat label="Held in escrow (Rs)" value={held} icon="🔒" tone="purple" />
            <Stat label="Pending requests" value={pending} icon="⏳" tone="amber" />
            <Stat label="Your rating" value={rating(uid)} icon="⭐" tone="blue" />
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <Title>Earnings by equipment (Rs)</Title>
              {per.length ? per.map((p) => <Bar key={p.n} label={p.n} v={p.v} max={Math.max(...per.map((x) => x.v), 1)} />) : <p className="text-sm text-slate-500">No data yet.</p>}
            </Card>
            <Card>
              <Title>Rental history</Title>
              {earn.length ? (
                earn.map((b) => (
                  <p key={b.id} className="border-b border-slate-100 py-2 text-sm">
                    {b.equipName} · {b.farmerName} · {b.from} → {b.to} · <b>Rs {b.total}</b>
                  </p>
                ))
              ) : (
                <p className="text-sm text-slate-500">No paid rentals yet.</p>
              )}
            </Card>
          </div>
        </>
      )}
    </>
  );
}