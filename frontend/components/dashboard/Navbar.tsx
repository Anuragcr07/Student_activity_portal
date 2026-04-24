"use client";

export function Navbar({ scrolled, active, onScrollTo, studentName, studentBatch }: any) {
  const initials = studentName.split(" ").map((n: any) => n[0]).join("").toUpperCase();

  const navLinks = [
    { id: "faculty", label: "Faculty" },
    { id: "placements", label: "Placements" },
    { id: "seminars", label: "Events" },
    { id: "hackathons", label: "Hackathons" },
  ];

  return (
    <nav className={`nav-container ${scrolled ? "nav-scrolled" : ""}`}>
      <style>{`
        .nav-container {
          position: fixed; top: 0; left: 0; right: 0; z-index: 1000;
          transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
          padding: 16px 0;
        }
        .nav-scrolled {
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(12px);
          padding: 10px 0;
          box-shadow: 0 4px 20px rgba(0,0,0,0.05);
          border-bottom: 1px solid rgba(226, 232, 240, 0.8);
        }
        .nav-content {
          max-width: 1200px; margin: 0 auto; padding: 0 24px;
          display: flex; align-items: center; justify-content: space-between;
        }
        .logo-group { display: flex; align-items: center; gap: 12px; cursor: pointer; }
        .logo-box {
          width: 40px; height: 40px; background: linear-gradient(135deg, #2563eb, #7c3aed);
          border-radius: 12px; display: grid; place-items: center; color: white;
          font-weight: 800; font-size: 18px; box-shadow: 0 4px 12px rgba(37,99,235,0.2);
        }
        .logo-text h1 { font-size: 18px; font-weight: 800; color: #0f172a; margin: 0; letter-spacing: -0.5px; }
        .logo-text p { font-size: 11px; color: #64748b; margin: 0; text-transform: uppercase; letter-spacing: 1px; font-weight: 600; }
        
        .nav-menu { display: flex; gap: 8px; background: rgba(241, 245, 249, 0.5); padding: 4px; border-radius: 12px; }
        .nav-btn {
          padding: 8px 16px; border-radius: 8px; border: none; background: transparent;
          font-size: 14px; font-weight: 600; color: #64748b; cursor: pointer; transition: 0.2s;
        }
        .nav-btn:hover { color: #2563eb; background: white; }
        
        .user-profile { display: flex; align-items: center; gap: 12px; padding-left: 20px; border-left: 1px solid #e2e8f0; }
        .user-info { text-align: right; }
        .user-name { font-size: 14px; font-weight: 700; color: #0f172a; display: block; }
        .user-meta { font-size: 11px; color: #94a3b8; font-weight: 600; }
        .avatar {
          width: 40px; height: 40px; border-radius: 50%; background: #f1f5f9;
          display: grid; place-items: center; font-size: 14px; font-weight: 700; color: #2563eb;
          border: 2px solid white; box-shadow: 0 0 0 1px #e2e8f0;
        }
        @media (max-width: 850px) { .nav-menu { display: none; } }
      `}</style>
      
      <div className="nav-content">
        <div className="logo-group" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
          <div className="logo-box">S</div>
          <div className="logo-text">
            <h1>StudentHub</h1>
            <p>IT Portal</p>
          </div>
        </div>

        <div className="nav-menu">
          {navLinks.map(link => (
            <button key={link.id} className="nav-btn" onClick={() => onScrollTo(link.id)}>
              {link.label}
            </button>
          ))}
        </div>

        <div className="user-profile">
          <div className="user-info">
            <span className="user-name">{studentName}</span>
            <span className="user-meta">Batch {studentBatch}</span>
          </div>
          <div className="avatar">{initials}</div>
        </div>
      </div>
    </nav>
  );
}