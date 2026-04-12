"use client";
import { NAV_LINKS } from "../../data/dashboard";

interface NavbarProps {
  scrolled: boolean;
  active: string;
  onScrollTo: (id: string) => void;
  studentName?: string;
  studentBatch?: string;
}

export function Navbar({ scrolled, active, onScrollTo, studentName = "Student", studentBatch = "IT" }: NavbarProps) {
  const initials = studentName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();

  return (
    <nav className={`navbar${scrolled ? " scrolled" : ""}`}>
      <style>{`
        .navbar {
          position: sticky; top: 0; z-index: 100; transition: all .35s;
          background: rgba(238,242,255,0.7); backdrop-filter: blur(20px);
          border-bottom: 1px solid transparent;
        }
        .navbar.scrolled {
          background: rgba(255,255,255,0.92); border-bottom-color: #e2e8f0;
          box-shadow: 0 2px 24px rgba(37,99,235,0.08);
        }
        .nav-inner {
          max-width: 1280px; margin: 0 auto; padding: 0 32px;
          display: flex; align-items: center; height: 62px;
        }
        .nav-brand { display: flex; align-items: center; gap: 10px; margin-right: 36px; cursor: pointer; animation: slideDown 0.5s ease both; }
        .brand-mark {
          width: 36px; height: 36px; border-radius: 10px;
          background: linear-gradient(135deg, #1d4ed8, #0891b2);
          display: grid; place-items: center; font-size: 13px; font-weight: 700;
          color: #fff; font-family: 'DM Mono', monospace; letter-spacing: -1px;
          box-shadow: 0 4px 12px rgba(37,99,235,0.3);
        }
        .brand-name { font-size: 15px; font-weight: 700; color: #0f172a; letter-spacing: -0.4px; }
        .brand-dept { font-size: 10px; color: #94a3b8; font-weight: 500; }
        .nav-links { display: flex; align-items: center; gap: 2px; flex: 1; }
        .nav-link {
          padding: 6px 14px; border-radius: 8px; font-size: 13px; font-weight: 500;
          color: #64748b; cursor: pointer; transition: all .15s; border: none; background: none; white-space: nowrap;
          animation: slideDown 0.5s ease both;
        }
        .nav-link:hover { color: #1d4ed8; background: rgba(37,99,235,0.08); }
        .nav-link.active { color: #1d4ed8; background: rgba(37,99,235,0.1); font-weight: 600; }
        .nav-user { display: flex; align-items: center; gap: 10px; margin-left: auto; animation: slideDown 0.5s ease both; }
        .nav-avatar {
          width: 36px; height: 36px; border-radius: 50%;
          background: linear-gradient(135deg, #2563eb, #0891b2);
          display: grid; place-items: center; font-size: 12px; font-weight: 700;
          color: #fff; font-family: 'DM Mono', monospace; cursor: pointer;
          box-shadow: 0 4px 12px rgba(37,99,235,0.25);
        }
        .nav-user-name { font-size: 13px; font-weight: 600; color: #0f172a; text-align: right; }
        .nav-user-batch { font-size: 10px; color: #94a3b8; text-align: right; }
        @media (max-width: 900px) { .nav-links { display: none; } }
      `}</style>
      <div className="nav-inner">
        <div className="nav-brand" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          <div className="brand-mark">SH</div>
          <div>
            <div className="brand-name">StudentHub</div>
            <div className="brand-dept">IT Department Portal</div>
          </div>
        </div>
        <div className="nav-links">
          {NAV_LINKS.map((l, i) => (
            <button
              key={l.id}
              className={`nav-link${active === l.id ? " active" : ""}`}
              style={{ animationDelay: `${i * 60}ms` }}
              onClick={() => onScrollTo(l.id)}
            >
              {l.label}
            </button>
          ))}
        </div>
        <div className="nav-user">
          <div>
            <div className="nav-user-name">{studentName}</div>
            <div className="nav-user-batch">{studentBatch}</div>
          </div>
          <div className="nav-avatar">{initials}</div>
        </div>
      </div>
    </nav>
  );
}
