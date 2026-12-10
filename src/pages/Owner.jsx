import { useState } from "react";
import { list, add, upd, del, notify, rating } from "../db";
import { Tabs, Badge, Card, Stat, Bar, Empty, Title, ICON, TYPES, inp, btn, btnBlue, btnRed } from "../ui";

const empty = { name: "", type: "Tractor", price: "", location: "", distance: "", description: "", condition: "Good", available: true };

export default function Owner({ uid, me }) {
  const [tab, setTab] = useState("My Equipment");
  const [, r] = useState(0);
  const re = () => r((x) => x + 1);
  const [f, setF] = useState(empty);
  const [edit, setEdit] = useState(null);
  const ch = (e) => {
    const { name, value, type, checked } = e.target;
    setF({ ...f, [name]: type === "checkbox" ? checked : value });
  };

  const eq = list("equipment").filter((e) => e.ownerId === uid);
  const bk = list("bookings").filter((b) => b.ownerId === uid).reverse();

  const save = (e) => {
    e.preventDefault();
    const d = { name: f.name, type: f.type, price: +f.price, location: f.location, distance: +f.distance, available: f.available };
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

  const earn = bk.filter((b) => ["paid", "completed"].includes(b.status));
  const released = bk.filter((b) => b.status === "completed").reduce((a, b) => a + b.total, 0);
  const held = bk.filter((b) => b.status === "paid").reduce((a, b) => a + b.total, 0);
  const per = eq.map((e) => ({ n: e.name, v: earn.filter((b) => b.equipmentId === e.id).reduce((a, b) => a + b.total, 0) }));
  const pending = bk.filter((b) => b.status === "pending").length;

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
          {me.verified && (
            <Card className="mb-6">
              <Title sub="Fill in the details and publish to farmers">{edit ? "Edit equipment" : "Add new equipment"}</Title>
              <form onSubmit={save} className="grid gap-3 md:grid-cols-3">
                <input name="name" value={f.name} onChange={ch} placeholder="Equipment name" required className={inp} />
                <select name="type" value={f.type} onChange={ch} className={inp}>
                  {TYPES.map((t) => <option key={t}>{t}</option>)}
                </select>
                <input name="price" type="number" value={f.price} onChange={ch} placeholder="Price per day (Rs)" required className={inp} />
                <input name="location" value={f.location} onChange={ch} placeholder="Village / location" required className={inp} />
                <input name="distance" type="number" min="0" value={f.distance} onChange={ch} placeholder="Distance from town (km)" required className={inp} />
                <select name="condition" value={f.condition || "Good"} onChange={ch} className={inp}><option>Excellent</option><option>Good</option><option>Fair</option></select>
                <textarea name="description" value={f.description || ""} onChange={ch} placeholder="Describe capacity, model, features, rental terms..." rows="2" className={inp + " md:col-span-3"} />
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" name="available" checked={f.available} onChange={ch} /> Available for rent
                </label>
                <button className={btn + " md:col-span-3"}>{edit ? "Update equipment" : "Add equipment"}</button>
              </form>
            </Card>
          )}
          <Title>My listings ({eq.length})</Title>
          <div className="grid gap-4 md:grid-cols-2">
            {eq.map((e) => (
              <Card key={e.id}>
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-50 text-3xl">{ICON[e.type]}</div>
                  <div className="flex-1">
                    <p className="font-semibold">{e.name}</p>
                    <p className="text-sm text-slate-500">Rs {e.price}/day · {e.location} · {e.distance} km</p>
                    {e.description && <p className="mt-1 text-sm text-slate-600">{e.description}</p>}
                    <p className="text-xs text-slate-500">Condition: {e.condition || "Not specified"}</p>
                    <span className={"text-xs font-semibold " + (e.available ? "text-emerald-600" : "text-red-500")}>
                      {e.available ? "● Available" : "● Unavailable"}
                    </span>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <button onClick={() => { setEdit(e.id); setF(e); window.scrollTo(0, 0); }} className={btnBlue}>Edit</button>
                  <button onClick={() => { del("equipment", e.id); re(); }} className={btnRed}>Delete</button>
                </div>
              </Card>
            ))}
          </div>
          {!eq.length && <Empty icon="🚜" text="No equipment listed yet." />}
        </>
      )}

      {tab === "Booking Requests" && (
        <div className="space-y-4">
          {bk.map((b) => (
            <Card key={b.id}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">{b.equipName}</p>
                  <p className="text-sm text-slate-500">Requested by {b.farmerName}</p>
                  <p className="text-sm text-slate-600">📅 {b.from} → {b.to} · Rs {b.total}</p>
                </div>
                <Badge s={b.status} />
              </div>
              <div className="mt-3 flex gap-2">
                {b.status === "cancelled" && <p className="mt-3 text-sm text-slate-500">The farmer cancelled this request.</p>}
                {b.status === "pending" && (
                  <>
                    <button onClick={() => accept(b)} className={btn}>Accept</button>
                    <button onClick={() => setSt(b, "rejected")} className={btnRed}>Reject</button>
                  </>
                )}
                {b.status === "paid" && <button onClick={() => setSt(b, "completed")} className={btnBlue}>Mark completed &amp; release payout</button>}
              </div>
            </Card>
          ))}
          {!bk.length && <Empty text="No booking requests yet." />}
        </div>
      )}

      {tab === "Earnings" && (
        <>
          <div className="mb-6 grid gap-4 md:grid-cols-4">
            <Stat label="Released payout (Rs)" value={released} icon="💰" tone="green" />
            <Stat label="Held in escrow (Rs)" value={held} icon="🔒" tone="purple" />
            <Stat label="Pending requests" value={pending} icon="⏳" tone="amber" />
            <Stat label="Your rating" value={rating(uid)} icon="⭐" tone="blue" />
          </div>
          <Card className="mb-6">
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
        </>
      )}
    </>
  );
}