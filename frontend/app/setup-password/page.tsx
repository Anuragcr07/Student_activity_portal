"use client";
import { useState, Suspense } from "react"; // 1. Added Suspense import
import { useSearchParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";

// 2. Move your form logic into a separate internal component
function SetupPasswordContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const token = searchParams.get("token");
  const email = searchParams.get("email");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) return setError("Passwords do not match");
    if (password.length < 6) return setError("Password must be at least 6 characters");

    setLoading(true);
    setError("");

    try {
      const data = await api.auth.setupPassword({ 
        token, 
        password,
        email
      });
      
      document.cookie = `auth_token=${data.token}; path=/; max-age=86400; SameSite=Lax`;
      document.cookie = `user_role=${data.user.role}; path=/; max-age=86400; SameSite=Lax`;
      localStorage.setItem("token", data.token);

      setSuccess(true);
      setTimeout(() => {
        router.push("/onboarding");
      }, 1500);

    } catch (err: any) {
      setError(err.response?.data?.message || "Invalid or expired setup link.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', background: '#f0f4ff', fontFamily: 'Sora' }}>
      <div style={{ background: 'white', padding: '40px', borderRadius: '24px', width: '100%', maxWidth: '400px', boxShadow: '0 12px 40px rgba(0,0,0,0.08)' }}>
        <h1 style={{ fontSize: '24px', fontWeight: 800, marginBottom: '8px', letterSpacing: '-0.5px' }}>Finalize Account</h1>
        <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '28px' }}>Create a password to activate your portal access.</p>

        {success ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={{ fontSize: '40px', marginBottom: '16px' }}>🎉</div>
            <div style={{ color: '#059669', fontWeight: 700, fontSize: '15px' }}>Account Activated!</div>
            <p style={{ fontSize: '13px', color: '#64748b', marginTop: '8px' }}>Taking you to onboarding...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '18px' }}>
              <label style={{ fontSize: '11px', fontWeight: 700, color: '#374151', display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>New Password</label>
              <input 
                type="password" 
                style={{ width: '100%', padding: '12px 14px', borderRadius: '12px', border: '1.5px solid #e2e8f0', outline: 'none' }} 
                placeholder="••••••••"
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                required 
              />
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '11px', fontWeight: 700, color: '#374151', display: 'block', marginBottom: '6px', textTransform: 'uppercase' }}>Confirm Password</label>
              <input 
                type="password" 
                style={{ width: '100%', padding: '12px 14px', borderRadius: '12px', border: '1.5px solid #e2e8f0', outline: 'none' }} 
                placeholder="••••••••"
                value={confirmPassword} 
                onChange={e => setConfirmPassword(e.target.value)} 
                required 
              />
            </div>
            {error && <div style={{ background: '#fef2f2', color: '#dc2626', fontSize: '12px', padding: '10px', borderRadius: '8px', marginBottom: '16px', fontWeight: 600 }}>⚠ {error}</div>}
            <button 
              type="submit" 
              disabled={loading} 
              style={{ width: '100%', padding: '14px', background: 'linear-gradient(135deg, #2563eb, #0891b2)', color: 'white', border: 'none', borderRadius: '12px', fontWeight: 700, cursor: 'pointer' }}
            >
              {loading ? "Activating..." : "Create Account & Continue →"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

// 3. The default export now wraps the content in Suspense
export default function SetupPasswordPage() {
  return (
    <Suspense fallback={<div style={{ padding: '100px', textAlign: 'center' }}>Loading session...</div>}>
      <SetupPasswordContent />
    </Suspense>
  );
}