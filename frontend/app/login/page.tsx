"use client";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token");

  // Form States
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    branch: "",
    rollNo: "",
  });

  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [verifying, setVerifying] = useState(!!token);

  // Auto-verify if token is in URL (Magic Link logic)
  useEffect(() => {
    if (!token) return;
    const verifyToken = async () => {
      try {
        const data = await api.auth.verifyMagicToken(token);
        localStorage.setItem("token", data.token);
        router.replace(data.isProfileComplete ? "/dashboard" : "/onboarding");
      } catch (e: any) {
        setError("Invalid or expired link. Please try again.");
        setVerifying(false);
      }
    };
    verifyToken();
  }, [token, router]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const sendLink = async () => {
    const { name, email, branch, rollNo } = formData;
    
    // Simple Validation
    if (!name || !email || !branch || !rollNo) {
      setError("Please fill in all details");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Sending all details to the backend
      await api.auth.sendMagicLink(formData);
      setSent(true);
    } catch (e: any) {
      setError(e.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (verifying) {
    return (
      <div className="status-container">
        <div className="status-card">
          <div className="spinner">🔐</div>
          <div>Verifying your login link...</div>
          {error && <div className="error-text">{error}</div>}
        </div>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Mono:wght@500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Sora', sans-serif; background: #f0f4ff; }
        
        .login-page { min-height: 100vh; display: grid; place-items: center; padding: 24px;
          background: radial-gradient(ellipse 70% 50% at 20% 10%, #c7d7fe55 0%, transparent 55%),
          linear-gradient(160deg, #eef2ff 0%, #f0f9ff 50%, #ecfdf5 100%); }
        
        .login-card { background: rgba(255, 255, 255, 0.92); backdrop-filter: blur(12px); border-radius: 24px; padding: 40px; 
          border: 1px solid rgba(255, 255, 255, 0.9); box-shadow: 0 12px 48px rgba(37, 99, 235, 0.1); width: 100%; max-width: 480px; }
        
        .login-logo { width: 44px; height: 44px; border-radius: 12px; background: linear-gradient(135deg, #1d4ed8, #0891b2); 
          display: grid; place-items: center; font-size: 16px; font-weight: 700; color: #fff; font-family: 'DM Mono'; margin-bottom: 20px; }
        
        .login-title { font-size: 24px; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 6px; }
        .login-sub { font-size: 13px; color: #64748b; margin-bottom: 24px; }

        .form-group { margin-bottom: 16px; }
        .login-label { font-size: 11px; font-weight: 700; color: #374151; margin-bottom: 6px; display: block; text-transform: uppercase; letter-spacing: 0.5px; }
        
        .login-input { width: 100%; padding: 11px 14px; border: 1.5px solid #e2e8f0; border-radius: 10px; font-size: 14px; 
          font-family: inherit; outline: none; transition: 0.2s; }
        .login-input:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1); }
        
        .login-btn { width: 100%; margin-top: 10px; padding: 13px; border-radius: 10px; border: none; 
          background: linear-gradient(135deg, #2563eb, #0891b2); color: #fff; font-size: 14px; font-weight: 700; 
          cursor: pointer; transition: 0.2s; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2); }
        .login-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 20px rgba(37, 99, 235, 0.3); }

        .status-container { min-height: 100vh; display: grid; place-items: center; background: #f0f4ff; font-family: 'Sora'; }
        .error-box { margin-top: 12px; padding: 10px; background: #fef2f2; border: 1px solid #fecaca; color: #dc2626; font-size: 12px; border-radius: 8px; font-weight: 600; }
        
        .success-state { text-align: center; padding: 20px 0; }
        .success-icon { font-size: 40px; margin-bottom: 16px; }
      `}</style>

      <div className="login-page">
        <div className="login-card">
          <div className="login-logo">SH</div>

          {!sent ? (
            <>
              <h1 className="login-title">Student Portal</h1>
              <p className="login-sub">Enter your details to receive a secure login link.</p>

              <div className="form-group">
                <label className="login-label">Full Name</label>
                <input name="name" className="login-input" placeholder="Anurag Sharma" value={formData.name} onChange={handleInputChange} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label className="login-label">Roll Number</label>
                  <input name="rollNo" className="login-input" placeholder="22IT101" value={formData.rollNo} onChange={handleInputChange} />
                </div>
                <div className="form-group">
                  <label className="login-label">Branch</label>
                  <select name="branch" className="login-input" value={formData.branch} onChange={handleInputChange}>
                    <option value="">Select</option>
                    <option value="IT">Information Tech</option>
                    <option value="CS">Computer Science</option>
                    <option value="EXTC">Electronics</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="login-label">College Email Address</label>
                <input name="email" type="email" className="login-input" placeholder="yourname@college.edu" value={formData.email} onChange={handleInputChange} />
              </div>

              {error && <div className="error-box">⚠ {error}</div>}

              <button className="login-btn" onClick={sendLink} disabled={loading}>
                {loading ? "Processing..." : "Get Access Link →"}
              </button>
            </>
          ) : (
            <div className="success-state">
              <div className="success-icon">📬</div>
              <h2 className="login-title">Link Sent!</h2>
              <p className="login-sub">We've sent a magic login link to <b>{formData.email}</b>. Please check your inbox.</p>
              <button className="login-btn" onClick={() => setSent(false)} style={{ background: '#64748b' }}>Edit Details</button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}