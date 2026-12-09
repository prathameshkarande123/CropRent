import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { Navigate } from "react-router-dom";
import { auth } from "../firebase";
import { getRole } from "../db";

export default function Protected({ role, children }) {
  const [state, setState] = useState({ loading: true, user: null, role: null });

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) return setState({ loading: false, user: null, role: null });
      setState({ loading: false, user, role: getRole(user.uid) });
    });
    return unsub;
  }, []);

  if (state.loading) return <p className="p-8">Loading...</p>;
  if (!state.user || state.role !== role) return <Navigate to="/login" />;
  return children;
}