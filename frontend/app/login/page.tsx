"use client";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { saveSession } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token"); // magic link lands here

  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [verifying, setVerifying] = useState(!!token);

  // Auto-verify if token is in URL
  useState(() => {
    if (!token) return;
    (async () => {
      try {
        const data = await api.auth.verifyMagicToken(token);
        saveSession(data.token, data.student.onboardingDone, "student");
        router.replace(data.student.onboardingDone ? "/dashboard" : "/onboarding");
      } catch (e: any) {
        setError(e.message || "Invalid or expired link. Please request a new one.");
        setVerifying(false);
      }
    })();
  });

  const sendLink = async () => {
    if (!email.trim()) { setError("Enter your college email address"); return; }
    setLoading(true); setError("");
    try {
      await api.auth.sendMagicLink(email.trim());
      setSent(true);
    } catch (e: any) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (verifying) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", fontFamily: "Sora,sans-serif", background: "#f0f4ff" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>🔐</div>
          <div style={{ fontSize: 16, fontWeight: 600, color: "#0f172a" }}>Verifying your login link…</div>
          <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 4 }}>Please wait</div>
          {error && <div style={{ marginTop: 16, color: "#dc2626", fontSize: 13 }}>{error}</div>}
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Mono:wght@500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Sora',sans-serif; background: #f0f4ff; }
        .login-page { min-height: 100vh; display: grid; place-items: center; padding: 24px;
          background: radial-gradient(ellipse 70% 50% at 20% 10%,#c7d7fe55 0%,transparent 55%),
          linear-gradient(160deg,#eef2ff 0%,#f0f9ff 50%,#ecfdf5 100%); }
        .login-card { background: rgba(255,255,255,0.92); backdrop-filter: blur(12px); border-radius: 24px; padding: 48px 40px; border: 1px solid rgba(255,255,255,0.9); box-shadow: 0 12px 48px rgba(37,99,235,0.1); width: 100%; max-width: 440px; }
        .login-logo { width: 48px; height: 48px; border-radius: 14px; background: linear-gradient(135deg,#1d4ed8,#0891b2); display: grid; place-items: center; font-size: 18px; font-weight: 700; color: #fff; font-family: 'DM Mono',monospace; box-shadow: 0 6px 16px rgba(37,99,235,0.3); margin-bottom: 24px; }
        .login-title { font-size: 26px; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 6px; }
        .login-sub { font-size: 13px; color: #64748b; margin-bottom: 32px; line-height: 1.6; }
        .login-label { font-size: 12px; font-weight: 700; color: #374151; margin-bottom: 6px; display: block; }
        .login-input { width: 100%; padding: 12px 16px; border: 1.5px solid #e2e8f0; border-radius: 12px; font-size: 14px; font-family: 'Sora',sans-serif; outline: none; transition: border-color .2s; }
        .login-input:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37,99,235,0.1); }
        .login-btn { width: 100%; margin-top: 16px; padding: 14px; border-radius: 12px; border: none; background: linear-gradient(135deg,#2563eb,#0891b2); color: #fff; font-size: 14px; font-weight: 700; font-family: 'Sora',sans-serif; cursor: pointer; transition: all .2s; box-shadow: 0 4px 16px rgba(37,99,235,0.25); }
        .login-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(37,99,235,0.3); }
        .login-btn:disabled { opacity: 0.7; cursor: not-allowed; }
        .login-error { margin-top: 12px; padding: 10px 14px; background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; font-size: 12px; color: #dc2626; font-weight: 600; }
        .login-success { text-align: center; }
        .login-success-icon { font-size: 48px; margin-bottom: 16px; }
        .login-success-title { font-size: 20px; font-weight: 800; margin-bottom: 8px; }
        .login-success-text { font-size: 13px; color: #64748b; line-height: 1.6; }
        .login-success-email { font-weight: 700; color: #2563eb; }
      `}</style>
      <div className="login-page">
        <div className="login-card">
          <div className="login-logo">SH</div>
          {!sent ? (
            <>
              <div className="login-title">Welcome to StudentHub</div>
              <div className="login-sub">Enter your college email to receive a secure login link. No password needed.</div>
              <label className="login-label">College Email Address</label>
              <input
                className="login-input"
                type="email"
                placeholder="yourname@college.edu"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === "Enter" && sendLink()}
              />
              {error && <div className="login-error">{error}</div>}
              <button className="login-btn" onClick={sendLink} disabled={loading}>
                {loading ? "Sending…" : "Send Login Link →"}
              </button>
            </>
          ) : (
            <div className="login-success">
              <div className="login-success-icon">📬</div>
              <div className="login-success-title">Check your email</div>
              <div className="login-success-text">
                We sent a login link to <span className="login-success-email">{email}</span>.<br />
                Click the link to log in. It expires in 30 minutes.
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
