"use client";
import { useEffect, useState } from "react";
import { useAuth, useUser } from "@/firebase/index";
import { getIdToken } from "firebase/auth";

export default function BootstrapPage() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const { user } = useUser();
  const auth = useAuth();

  async function handleBootstrap() {
    setLoading(true);
    try {
      const token = await getIdToken(auth.currentUser, true);
      const res = await fetch(`/api/bootstrap-admins?token=${token}`);
      const html = await res.text();
      // Open in new tab
      const win = window.open("", "_blank");
      win.document.write(html);
    } catch (err) {
      setResult("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    // Auto-run if user is logged in
    if (user && auth?.currentUser) handleBootstrap();
  }, [user]);

  return (
    <div style={{ padding: 40, fontFamily: "monospace" }}>
      <h1>Admin Bootstrap</h1>
      <p>Signed in as: {user?.email || "Not signed in"}</p>
      <button onClick={handleBootstrap} disabled={loading}
        style={{ padding: "12px 24px", background: "#16a34a", color: "#fff", border: "none", borderRadius: 8, cursor: "pointer", fontSize: 16 }}>
        {loading ? "Running..." : "Add Missing Admins to Firestore"}
      </button>
      {result && <pre style={{ marginTop: 20, background: "#111", color: "#0f0", padding: 16, borderRadius: 8 }}>{result}</pre>}
    </div>
  );
}
