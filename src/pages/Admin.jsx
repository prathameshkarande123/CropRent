import { useState } from "react";
import { list, del, users, patchUser, notify } from "../db";
import { Tabs, Badge, Card, Stat, Bar, Empty, Title, ICON, btn, btnRed, btnGray } from "../ui";

export default function Admin() {
  const [tab, setTab] = useState("Overview");
  const [, r] = useState(0);
  const re = () => r((x) => x + 1);
  const U = Object.entries(users());
  const eq = list("equipment");
  const bk = list("bookings");
  const st = ["pending", "accepted", "paid", "completed", "rejected"].map((s) => ({ s, v: bk.filter((b) => b.status === s).length }));
  const rev = bk.filter((b) => ["paid", "completed"].includes(b.status)).reduce((a, b) => a + b.total, 0);
  const unverified = U.filter(([, u]) => u.role === "owner" && !u.verified).length;

  return (
    <>
      <Tabs tabs={["Overview", "Users", "Listings", "Bookings"]} tab={tab} setTab={setTab} />

      {tab === "Overview" && (
        <>
          <div className="mb-6 grid gap-4 md:grid-cols-4">
            <Stat label="Total users" value={U.length} icon="👥" tone="blue" />
            <Stat label="Equipment listed" value={eq.length} icon="🚜" tone="green" />
            <Stat label="Total bookings" value={bk.length} icon="📋" tone="purple" />
            <Stat label="Transactions (Rs)" value={rev} icon="💰" tone="amber" />
          </div>
          {unverified > 0 && (
            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              ⚠ {unverified} owner(s) waiting for verification. Open the Users tab to approve.
            </div>
          )}
          <Card>
            <Title>Bookings by status</Title>
            {st.map((x) => <Bar key={x.s} label={x.s} v={x.v} max={Math.max(...st.map((y) => y.v), 1)} />)}
          </Card>
        </>
      )}

      {tab === "Users" && (
        <div className="space-y-3">
          {U.map(([id, u]) => (
            <Card key={id} className="flex items-center justify-between">
              <div>
                <p className="font-semibold">{u.name} <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs capitalize">{u.role}</span></p>
                <p className="text-sm text-slate-500">{u.email} · {u.village}</p>
              </div>
              {u.role === "owner" &&
                (u.verified ? (
                  <button onClick={() => { patchUser(id, { verified: false }); re(); }} className={btnGray}>Revoke</button>
                ) : (
                  <button onClick={() => { patchUser(id, { verified: true }); notify(id, "Your owner account has been verified"); re(); }} className={btn}>Verify owner</button>
                ))}
            </Card>
          ))}
          {!U.length && <Empty text="No users yet." />}
        </div>
      )}

      {tab === "Listings" && (
        <div className="space-y-3">
          {eq.map((e) => (
            <Card key={e.id} className="flex items-center justify-between">
              <p>{ICON[e.type]} <b>{e.name}</b> · Rs {e.price}/day · {e.location}</p>
              <button onClick={() => { del("equipment", e.id); re(); }} className={btnRed}>Remove</button>
            </Card>
          ))}
          {!eq.length && <Empty text="No listings yet." />}
        </div>
      )}

      {tab === "Bookings" && (
        <div className="space-y-3">
          {bk.map((b) => (
            <Card key={b.id} className="flex items-center justify-between">
              <p>{b.equipName} · {b.farmerName} · {b.from} → {b.to} · <b>Rs {b.total}</b></p>
              <Badge s={b.status} />
            </Card>
          ))}
          {!bk.length && <Empty text="No bookings yet." />}
        </div>
      )}
    </>
  );
}