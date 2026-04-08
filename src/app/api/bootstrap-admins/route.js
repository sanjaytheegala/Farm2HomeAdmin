import { NextResponse } from "next/server";

// Temporary bootstrap endpoint: adds missing UIDs to roles_admin
// Uses the Firebase REST API with service auth
// DELETE THIS FILE AFTER USE

const PROJECT_ID = "farm2home-4a7a2";

// These are the UIDs that need admin access in the Farm2HomeAdmin panel
const MISSING_ADMINS = [
  { uid: "GwvC99XVRjahG8wuIjd7jQp5zvb2", email: "eagletheegala@gmail.com" },
  { uid: "ApibDV7r0KNGonYDUWtv85vtgpH2", email: "manasatheegala05@gmail.com" },
  { uid: "9RWRJV3SYWMOQbUclEjiX4wozYg1", email: "theegalasanjay@gmail.com" },
  { uid: "vSuMcxFP2XapuJWOtTaugp1g3J92", email: "sanjay@gmail.com" },
  { uid: "8ljAoBgT2WgE69b0u9MK1NBjQur2", email: "theegalamanasa05@gmail.com" },
  { uid: "OJYHkYRR71csdyI89C00kT4QyVn2", email: "eample05@gmail.com" },
];

export async function POST(request) {
  // Requires a Firebase ID token from an existing admin in the Authorization header
  const authHeader = request.headers.get("Authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Missing Authorization header" }, { status: 401 });
  }

  const idToken = authHeader.slice(7);
  const results = [];

  for (const admin of MISSING_ADMINS) {
    const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/roles_admin/${admin.uid}`;
    const body = JSON.stringify({
      fields: {
        email: { stringValue: admin.email },
        role: { stringValue: "superadmin" },
        grantedAt: { stringValue: new Date().toISOString().split("T")[0] },
      },
    });

    try {
      const res = await fetch(url, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${idToken}`,
          "Content-Type": "application/json",
        },
        body,
      });
      results.push({ uid: admin.uid, email: admin.email, status: res.status, ok: res.ok });
    } catch (err) {
      results.push({ uid: admin.uid, email: admin.email, status: "error", error: err.message });
    }
  }

  return NextResponse.json({ results });
}

// Simple GET to trigger from the admin panel UI
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");

  if (!token) {
    return new Response(`
      <html><body style="font-family:monospace;padding:20px">
        <h2>Admin Bootstrap</h2>
        <p>This endpoint adds missing UIDs to roles_admin.</p>
        <p>Open browser console on localhost:9002 and run:</p>
        <pre style="background:#111;color:#0f0;padding:10px;border-radius:8px">
import { getAuth } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-auth.js";
// Then get the ID token and navigate to:
// /api/bootstrap-admins?token=YOUR_ID_TOKEN
        </pre>
      </body></html>
    `, { headers: { "Content-Type": "text/html" } });
  }

  const results = [];
  for (const admin of MISSING_ADMINS) {
    const url = `https://firestore.googleapis.com/v1/projects/${PROJECT_ID}/databases/(default)/documents/roles_admin/${admin.uid}`;
    const body = JSON.stringify({
      fields: {
        email: { stringValue: admin.email },
        role: { stringValue: "superadmin" },
        grantedAt: { stringValue: new Date().toISOString().split("T")[0] },
      },
    });

    try {
      const res = await fetch(url, {
        method: "PATCH",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body,
      });
      const data = await res.json();
      results.push({ email: admin.email, status: res.status, ok: res.ok });
    } catch (err) {
      results.push({ email: admin.email, error: err.message });
    }
  }

  const allOk = results.every(r => r.ok);
  return new Response(`
    <html><body style="font-family:monospace;padding:20px;background:#0f0f0f;color:#fff">
      <h2>${allOk ? "✅" : "⚠️"} Bootstrap Results</h2>
      ${results.map(r => `<div style="padding:8px;margin:4px;background:${r.ok ? "#063" : "#600"};border-radius:6px">
        ${r.ok ? "✅" : "❌"} ${r.email} → HTTP ${r.status}
      </div>`).join("")}
      ${allOk ? "<p style='color:#0f0'>All admins added successfully! You can now delete /api/bootstrap-admins/route.js</p>" : ""}
    </body></html>
  `, { headers: { "Content-Type": "text/html" } });
}
