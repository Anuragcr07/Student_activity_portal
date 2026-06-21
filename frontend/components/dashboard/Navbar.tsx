"use client";
import { useRouter } from "next/navigation";

interface NavbarProps {
  scrolled: boolean;
  active: string;
  onScrollTo: (id: string) => void;
  studentName: string;
  studentBatch: string;
}

export function Navbar({ scrolled, onScrollTo, studentName, studentBatch }: NavbarProps) {
  const router = useRouter();
  
  // Safe initials generation
  const initials = studentName
    ? studentName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "ST";

  const navLinks = [
    { id: "faculty", label: "Faculty" },
    { id: "placements", label: "Placements" },
    { id: "seminars", label: "Events" },
    { id: "hackathons", label: "Hackathons" },
    { id: "resume-analysis", label: "Resume Analysis", route: "/resume-analysis" },
  ];

  const handleLogout = () => {
    // 1. Clear all cookies used for authentication and middleware
    document.cookie = "auth_token=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Lax";
    document.cookie = "user_role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Lax";
    document.cookie = "onboarding_complete=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC; SameSite=Lax";
    
    // 2. Clear LocalStorage
    localStorage.removeItem("token");
    localStorage.removeItem("onboarding_draft");

    // 3. Redirect to login
    router.replace("/login");
  };

  return (
    <nav className={`nav-container ${scrolled ? "nav-scrolled" : ""}`}>
      <style>{`
        .nav-container {
          position: fixed; top: 0; left: 0; right: 0; z-index: 1000;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          padding: 16px 0;
        }
        .nav-scrolled {
          background: rgba(255, 255, 255, 0.85);
          backdrop-filter: blur(16px);
          padding: 8px 0;
          box-shadow: 0 4px 20px rgba(0,0,0,0.04);
          border-bottom: 1px solid rgba(226, 232, 240, 0.8);
        }
        .nav-content {
          max-width: 1200px; margin: 0 auto; padding: 0 24px;
          display: flex; align-items: center; justify-content: space-between;
        }
        .logo-group { display: flex; align-items: center; gap: 12px; cursor: pointer; }
        .logo-box {
          width: 38px; height: 38px; background: linear-gradient(135deg, #2563eb, #7c3aed);
          border-radius: 10px; display: grid; place-items: center; color: white;
          font-weight: 800; font-size: 16px; box-shadow: 0 4px 12px rgba(37,99,235,0.2);
        }
        .logo-text h1 { font-size: 16px; font-weight: 800; color: #0f172a; margin: 0; letter-spacing: -0.5px; }
        .logo-text p { font-size: 10px; color: #64748b; margin: 0; text-transform: uppercase; letter-spacing: 1px; font-weight: 700; }
        
        .nav-menu { display: flex; gap: 4px; background: rgba(241, 245, 249, 0.6); padding: 4px; border-radius: 12px; margin: 0 20px; }
        .nav-btn {
          padding: 8px 16px; border-radius: 8px; border: none; background: transparent;
          font-size: 13px; font-weight: 600; color: #64748b; cursor: pointer; transition: 0.2s;
        }
        .nav-btn:hover { color: #2563eb; background: white; box-shadow: 0 2px 8px rgba(0,0,0,0.04); }
        
        .user-section { display: flex; align-items: center; gap: 16px; }
        .profile-actions { display: flex; align-items: center; gap: 8px; padding-right: 16px; border-right: 1px solid #e2e8f0; }
        
        .btn-action {
          padding: 7px 14px; border-radius: 8px; font-size: 12px; font-weight: 700; cursor: pointer; transition: 0.2s;
        }
        .btn-edit { 
          background: #eff6ff; color: #2563eb; border: 1px solid #bfdbfe;
        }
        .btn-edit:hover { background: #2563eb; color: #fff; }
        
        .btn-logout {
          background: #fff; color: #dc2626; border: 1px solid #fecaca;
        }
        .btn-logout:hover { background: #dc2626; color: #fff; }

        .user-profile { display: flex; align-items: center; gap: 10px; }
        .user-info { text-align: right; line-height: 1.2; }
        .user-name { font-size: 13px; font-weight: 700; color: #0f172a; display: block; }
        .user-meta { font-size: 10px; color: #94a3b8; font-weight: 600; }
        .avatar {
          width: 36px; height: 36px; border-radius: 50%; background: #f1f5f9;
          display: grid; place-items: center; font-size: 12px; font-weight: 700; color: #2563eb;
          border: 2px solid white; box-shadow: 0 0 0 1px #e2e8f0;
        }

        @media (max-width: 950px) { 
          .nav-menu { display: none; }
          .user-info { display: none; }
        }
      `}</style>
      
      <div className="nav-content">
        <div className="logo-group" onClick={() => router.push('/dashboard')}>
          <div className="logo-box">S</div>
          <div className="logo-text">
            <h1>StudentHub</h1>
            <p>IT Department</p>
          </div>
        </div>

        <div className="nav-menu">
          {navLinks.map(link => (
            <button
              key={link.id}
              className="nav-btn"
              onClick={() => ("route" in link ? router.push(link.route) : onScrollTo(link.id))}
            >
              {link.label}
            </button>
          ))}
        </div>

        <div className="user-section">
          <div className="profile-actions">
            <button className="btn-action btn-edit" onClick={() => router.push('/onboarding')}>
              Edit Profile
            </button>
            <button className="btn-action btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </div>

          <div className="user-profile">
            <div className="user-info">
              <span className="user-name">{studentName}</span>
              <span className="user-meta">{studentBatch}</span>
            </div>
            <div className="avatar">{initials}</div>
          </div>
        </div>
      </div>
    </nav>
  );
}