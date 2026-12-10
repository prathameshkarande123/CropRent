import { useState } from "react";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { useNavigate, Link } from "react-router-dom";
import { auth } from "../firebase";
import { setUser } from "../db";
import { AuthLayout, PasswordInput, Spinner, inp, btn } from "../ui";

export default function Register() {
  const [f, setF] = useState({ name: "", email: "", password: "", role: "farmer", village: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const ch = (e) => setF({ ...f, [e.target.name]: e.target.value });

  const go = async (e) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const c = await createUserWithEmailAndPassword(auth, f.email, f.password);
      await setUser(c.user.uid, { name: f.name, email: f.email, role: f.role, village: f.village });
      nav("/login");
    } catch (x) {
      setErr(x.code === "auth/email-already-in-use" ? "This email is already registered. Please login." : x.message);
      setBusy(false);
    }
  };

  return (
    <AuthLayout title="Create your account" sub="Join CropRent as a farmer or an equipment owner">
      <form onSubmit={go} className="space-y-4">
        {err && <p className="animate-pop rounded-lg bg-red-50 p-3 text-sm text-red-600">{err}</p>}
        <input name="name" placeholder="Full name" required onChange={ch} className={inp} />
        <input name="email" type="email" placeholder="Email address" required onChange={ch} className={inp} />
        <PasswordInput name="password" placeholder="Password (min 6 characters)" onChange={ch} />
        <input name="village" placeholder="Village / city" required onChange={ch} className={inp} />
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">Choose your role</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setF({ ...f, role: "farmer" })}
              className={`rounded-xl border p-3 text-left transition ${f.role === "farmer" ? "border-[#176b48] bg-[#edf4e6] shadow-[0_8px_20px_-14px_rgba(23,107,72,.8)]" : "border-slate-200 bg-white hover:border-[#bed0ad]"}`}
            >
              <span className="text-xl">🌾</span>
              <span className="mt-1 block text-sm font-bold text-slate-900">Farmer</span>
              <span className="mt-1 block text-xs text-slate-500">Find and rent nearby machinery</span>
            </button>
            <button
              type="button"
              onClick={() => setF({ ...f, role: "owner" })}
              className={`rounded-xl border p-3 text-left transition ${f.role === "owner" ? "border-[#176b48] bg-[#edf4e6] shadow-[0_8px_20px_-14px_rgba(23,107,72,.8)]" : "border-slate-200 bg-white hover:border-[#bed0ad]"}`}
            >
              <span className="text-xl">🚜</span>
              <span className="mt-1 block text-sm font-bold text-slate-900">Equipment Owner</span>
              <span className="mt-1 block text-xs text-slate-500">List idle machines and earn</span>
            </button>
          </div>
        </div>
        <button disabled={busy} className={btn + " w-full py-2.5"}>{busy && <Spinner />} Create account</button>
        <p className="text-center text-sm text-slate-500">
          Already registered?{" "}
          <Link to="/login" className="font-medium text-emerald-700">Login</Link>
        </p>
      </form>
    </AuthLayout>
  );
}