import { useState } from "react";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { useNavigate, Link } from "react-router-dom";
import { auth } from "../firebase";
import { getUser, setUser } from "../db";
import { AuthLayout, PasswordInput, Spinner, inp, btn } from "../ui";

const ADMIN = "admin@croprent.com";

export default function Login() {
  const [mode, setMode] = useState("login");
  const [email, setE] = useState("");
  const [pw, setP] = useState("");
  const [err, setErr] = useState("");
  const [ok, setOk] = useState("");
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();

  const login = async (e) => {
    e.preventDefault();
    setErr(""); setBusy(true);
    try {
      const c = await signInWithEmailAndPassword(auth, email.trim(), pw);
      let u = getUser(c.user.uid);
      // admin account: create or repair the profile automatically
      if (c.user.email.toLowerCase() === ADMIN && (!u || u.role !== "admin")) {
        setUser(c.user.uid, { name: u?.name || "Admin", email: ADMIN, role: "admin", village: u?.village || "HQ" });
        u = getUser(c.user.uid);
      }
      if (!u) { setBusy(false); return setErr("No profile found in this browser. Please register a new account."); }
      nav("/" + u.role);
    } catch (x) {
      setErr(
        x.code === "auth/invalid-credential" || x.code === "auth/wrong-password" || x.code === "auth/user-not-found"
          ? "Invalid email or password"
          : "Login error: " + x.code
      );
      setBusy(false);
    }
  };

  const reset = async (e) => {
    e.preventDefault();
    setErr(""); setOk(""); setBusy(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setOk("Request sent for " + email.trim() + ". Check your inbox and spam folder.");
    } catch (x) {
      setErr("Error: " + x.code);
    }
    setBusy(false);
  };

  if (mode === "forgot")
    return (
      <AuthLayout title="Forgot password?" sub="Enter your email and we will send you a reset link">
        <form onSubmit={reset} className="space-y-4">
          {err && <p className="animate-pop rounded-lg bg-red-50 p-3 text-sm text-red-600">{err}</p>}
          {ok && <p className="animate-pop rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{ok}</p>}
          <input type="email" placeholder="Registered email address" required value={email} onChange={(e) => setE(e.target.value)} className={inp} />
          <button disabled={busy} className={btn + " w-full py-2.5"}>{busy && <Spinner />} Send reset link</button>
          <button type="button" onClick={() => { setMode("login"); setErr(""); setOk(""); }} className="w-full text-center text-sm font-medium text-emerald-700">
            ← Back to login
          </button>
        </form>
      </AuthLayout>
    );

  return (
    <AuthLayout title="Welcome back" sub="Login to continue to CropRent">
      <form onSubmit={login} className="space-y-4">
        {err && <p className="animate-pop rounded-lg bg-red-50 p-3 text-sm text-red-600">{err}</p>}
        <input type="email" placeholder="Email address" required value={email} onChange={(e) => setE(e.target.value)} className={inp} />
        <PasswordInput onChange={(e) => setP(e.target.value)} />
        <div className="text-right">
          <button type="button" onClick={() => { setMode("forgot"); setErr(""); }} className="text-sm font-medium text-emerald-700 hover:underline">
            Forgot password?
          </button>
        </div>
        <button disabled={busy} className={btn + " w-full py-2.5"}>{busy && <Spinner />} Login</button>
        <p className="text-center text-sm text-slate-500">
          New to CropRent?{" "}
          <Link to="/register" className="font-medium text-emerald-700">Create an account</Link>
        </p>
      </form>
    </AuthLayout>
  );
}