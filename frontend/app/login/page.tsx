"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  
  // Toggle between "Register/Request" and "Login"
  const [isLoginMode, setIsLoginMode] = useState(false);
  
  // Form States
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    rollNo: "",
    year: "",
    password: "", 
  });

  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 1. Logic for NEW STUDENTS to request access
  const handleRequestAccess = async () => {
    const { name, email, year, rollNo } = formData;
    if (!name || !email || !year || !rollNo) {
      setError("Please fill in all details for the request");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await api.auth.requestAccess({ name, email, year, rollNo, branch: "IT" });
      setSent(true);
    } catch (e: any) {
      setError(e.response?.data?.message || "Request failed. Check your connection.");
    } finally {
      setLoading(false);
    }
  };

  // 2. Logic for APPROVED USERS (Students & Admins) to Login
  const handleLogin = async () => {
    if (!formData.email || !formData.password) {
      setError("Email and Password are required");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await api.auth.login({ 
        email: formData.email, 
        password: formData.password 
      });
      
      const { token, user } = res;

      if (!token) throw new Error("Invalid server response");

      /**
       * ── SET COOKIES FOR ROOT PAGE & MIDDLEWARE ───────────────────────
       * Max-age is 24 hours (86400 seconds)
       */
      document.cookie = `auth_token=${token}; path=/; max-age=86400; SameSite=Lax`;
      document.cookie = `user_role=${user.role}; path=/; max-age=86400; SameSite=Lax`;
      
      // Important for your RootPage logic
      const complete = user.isProfileComplete ? "true" : "false";
      document.cookie = `onboarding_complete=${complete}; path=/; max-age=86400; SameSite=Lax`;
      
      // Save token for Axios interceptor
      localStorage.setItem("token", token);

      // 3. Redirect Logic
      if (user.role === 'ADMIN') {
        router.push("/admin");
      } else if (!user.isProfileComplete) {
        router.push("/onboarding");
      } else {
        router.push("/dashboard");
      }
    } catch (e: any) {
      setError(e.response?.data?.message || "Invalid credentials. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=DM+Mono:wght@500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Sora', sans-serif; background: #f0f4ff; }
        .login-page { min-height: 100vh; display: grid; place-items: center; padding: 24px; background: linear-gradient(160deg, #eef2ff 0%, #f0f9ff 50%, #ecfdf5 100%); }
        .login-card { background: rgba(255, 255, 255, 0.92); backdrop-filter: blur(12px); border-radius: 24px; padding: 40px; border: 1px solid white; box-shadow: 0 12px 48px rgba(37, 99, 235, 0.1); width: 100%; max-width: 450px; }
        .login-logo { width: 44px; height: 44px; border-radius: 12px; background: linear-gradient(135deg, #1d4ed8, #0891b2); display: grid; place-items: center; font-size: 16px; font-weight: 700; color: #fff; font-family: 'DM Mono'; margin-bottom: 20px; box-shadow: 0 4px 12px rgba(37,99,235,0.3); }
        .login-title { font-size: 24px; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 6px; color: #0f172a; }
        .login-sub { font-size: 13px; color: #64748b; margin-bottom: 24px; }
        .form-group { margin-bottom: 16px; }
        .login-label { font-size: 11px; font-weight: 700; color: #374151; margin-bottom: 6px; display: block; text-transform: uppercase; letter-spacing: 0.5px; }
        .login-input { width: 100%; padding: 11px 14px; border: 1.5px solid #e2e8f0; border-radius: 10px; font-size: 14px; font-family: inherit; outline: none; transition: 0.2s; background: #fff; }
        .login-input:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1); }
        .login-btn { width: 100%; margin-top: 10px; padding: 13px; border-radius: 10px; border: none; background: linear-gradient(135deg, #2563eb, #0891b2); color: #fff; font-size: 14px; font-weight: 700; cursor: pointer; transition: 0.2s; box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2); }
        .login-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 20px rgba(37, 99, 235, 0.3); }
        .error-box { margin-top: 12px; padding: 10px; background: #fef2f2; border: 1px solid #fecaca; color: #dc2626; font-size: 12px; border-radius: 8px; font-weight: 600; }
        .toggle-text { text-align: center; margin-top: 20px; font-size: 13px; color: #64748b; }
        .toggle-link { color: #2563eb; font-weight: 700; cursor: pointer; text-decoration: none; }
        .toggle-link:hover { text-decoration: underline; }
      `}</style>

      <div className="login-page">
        <div className="login-card">
          <div className="login-logo">SH</div>

          {!sent ? (
            <>
              <h1 className="login-title">{isLoginMode ? "Welcome Back" : "Register Access"}</h1>
              <p className="login-sub">{isLoginMode ? "Enter credentials to access portal." : "Submit details for admin approval."}</p>

              {!isLoginMode && (
                <>
                  <div className="form-group">
                    <label className="login-label">Full Name</label>
                    <input name="name" className="login-input" placeholder="e.g. Anurag Sharma" value={formData.name} onChange={handleInputChange} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                    <div className="form-group">
                      <label className="login-label">Roll No</label>
                      <input name="rollNo" className="login-input" placeholder="22IT101" value={formData.rollNo} onChange={handleInputChange} />
                    </div>
                    <div className="form-group">
                      <label className="login-label">Year</label>
                      <select name="year" className="login-input" value={formData.year} onChange={handleInputChange}>
                        <option value="">Select</option>
                        <option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              <div className="form-group">
                <label className="login-label">College Email</label>
                <input name="email" type="email" className="login-input" placeholder="name@college.edu" value={formData.email} onChange={handleInputChange} />
              </div>

              {isLoginMode && (
                <div className="form-group">
                  <label className="login-label">Password</label>
                  <input name="password" type="password" className="login-input" placeholder="••••••••" value={formData.password} onChange={handleInputChange} />
                </div>
              )}

              {error && <div className="error-box">⚠ {error}</div>}

              <button className="login-btn" onClick={isLoginMode ? handleLogin : handleRequestAccess} disabled={loading}>
                {loading ? "Processing..." : isLoginMode ? "Login →" : "Request Access →"}
              </button>

              <p className="toggle-text">
                {isLoginMode ? "New student?" : "Approved?"} {" "}
                <span className="toggle-link" onClick={() => {setIsLoginMode(!isLoginMode); setError("");}}>
                  {isLoginMode ? "Request here" : "Login here"}
                </span>
              </p>
            </>
          ) : (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '48px', marginBottom: '16px' }}>📬</div>
              <h2 className="login-title">Request Sent!</h2>
              <p className="login-sub">Admin will review your request. Check your email for a setup link once approved.</p>
              <button className="login-btn" onClick={() => setSent(false)} style={{ background: '#64748b' }}>Edit Details</button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}