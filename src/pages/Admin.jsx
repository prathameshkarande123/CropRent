import { useState } from "react";
import { list, del, upd, users, patchUser, notify } from "../db";
import { Tabs, Badge, Card, Stat, Bar, Empty, Title, PageBanner, btn, btnRed, btnGray } from "../ui";
import EqImg from "../components/EqImg";

export default function Admin() {
  const [tab, setTab] = useState("Overview");
  const [, r] = useState(0);
  const re = () => r((x) => x + 1);
  const U = Object.entries(users());
  const eq = list("equipment");
  const bk = list("bookings");
  const reports = list("reports").reverse();
  const openReports = reports.filter((x) => x.status === "open");
  const st = ["pending", "accepted", "reschedule", "paid", "completed", "rejected", "cancelled"].map((s) => ({ s, v: bk.filter((b) => b.status === s).length }));
  const rev = bk.filter((b) => ["paid", "completed"].includes(b.status)).reduce((a, b) => a + b.total, 0);
  const unverified = U.filter(([, u]) => u.role === "owner" && !u.verified).length;

  const removeListing = (rep) => {
    del("equipment", rep.equipmentId);
    upd("reports", rep.id, { status: "resolved" });
    notify(rep.ownerId, `Your listing "${rep.equipName}" was removed after a report`);
    re();
  };

  return (
    <>
      <Tabs tabs={["Overview", "Users", "Listings", "Bookings", "Reports"]} tab={tab} setTab={setTab} />

      {tab === "Overview" && (
        <>
          <PageBanner title="Admin Overview" sub="Marketplace health, verification backlog and booking distribution" eyebrow="Administration" />
          <div className="mb-6 grid gap-4 md:grid-cols-4">
            <Stat label="Total users" value={U.length} icon="👥" tone="blue" />
            <Stat label="Equipment listed" value={eq.length} icon="🚜" tone="green" />
            <Stat label="Total bookings" value={bk.length} icon="📋" tone="purple" />
            <Stat label="Transactions (Rs)" value={rev} icon="💰" tone="amber" />
          </div>
          {unverified > 0 && (
            <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              ⚠ {unverified} owner(s) waiting for verification. Open the Users tab to approve.
            </div>
          )}
          {openReports.length > 0 && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              🚩 {openReports.length} open report(s). Open the Reports tab to review.
            </div>
          )}
          <Card>
            <Title>Bookings by status</Title>
            {st.map((x) => <Bar key={x.s} label={x.s} v={x.v} max={Math.max(...st.map((y) => y.v), 1)} />)}
          </Card>
        </>
      )}

      {tab === "Users" && (
        <>
          <PageBanner title="Users" sub="Verify equipment owners and manage platform accounts" eyebrow="Administration" />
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
        </>
      )}

      {tab === "Listings" && (
        <>
          <PageBanner title="Equipment Listings" sub="Inspect and remove listings that violate marketplace rules" eyebrow="Administration" />
          <div className="space-y-3">
          {eq.map((e) => (
            <Card key={e.id} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <EqImg e={e} size={48} />
                <p><b>{e.name}</b> · Rs {e.price}/day · {e.location}</p>
              </div>
              <button onClick={() => { del("equipment", e.id); re(); }} className={btnRed}>Remove</button>
            </Card>
          ))}
          {!eq.length && <Empty text="No listings yet." />}
          </div>
        </>
      )}

      {tab === "Bookings" && (
        <>
          <PageBanner title="All Platform Bookings" sub="Live rent, payment and completion status across the marketplace" eyebrow="Administration" />
          <div className="space-y-3">
          {bk.map((b) => (
            <Card key={b.id} className="flex items-center justify-between">
              <p>{b.equipName} · {b.farmerName} · {b.from} → {b.to} · <b>Rs {b.total}</b></p>
              <Badge s={b.status} />
            </Card>
          ))}
          {!bk.length && <Empty text="No bookings yet." />}
          </div>
        </>
      )}

      {tab === "Reports" && (
        <>
          <PageBanner title="Listing Reports" sub="Review flagged listings and take moderation action" eyebrow="Administration" />
          <div className="space-y-3">
          <Title sub="Issues reported by farmers">{openReports.length} open report(s)</Title>
          {reports.map((x) => (
            <Card key={x.id}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">🚩 {x.equipName}</p>
                  <p className="text-sm text-slate-600">Reported by {x.reporterName}: “{x.reason}”</p>
                </div>
                <Badge s={x.status === "open" ? "pending" : "completed"} />
              </div>
              {x.status === "open" && (
                <div className="mt-3 flex gap-2">
                  <button onClick={() => removeListing(x)} className={btnRed}>Remove listing</button>
                  <button onClick={() => { upd("reports", x.id, { status: "resolved" }); re(); }} className={btnGray}>Dismiss report</button>
                </div>
              )}
            </Card>
          ))}
          {!reports.length && <Empty icon="✅" text="No reports. Everything looks good." />}
          </div>
        </>
      )}
    </>
  );
}