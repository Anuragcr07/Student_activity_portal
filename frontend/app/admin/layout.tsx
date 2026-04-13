"use client";
import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { clearSession } from "@/lib/auth";

const NAV = [
  { href: "/admin", label: "Overview", icon: "◈" },
  { href: "/admin/requests", label: "Join Requests", icon: "◉", badge: true },
  { href: "/admin/students", label: "All Students", icon: "◆" },
  { href: "/admin/reports", label: "Reports", icon: "◎" },
  { href: "/admin/content", label: "Dashboard Content", icon: "▣" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [pendingCount, setPendingCount] = useState(0);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/requests?status=pending`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
    })
      .then(r => r.json())
      .then(d => setPendingCount(Array.isArray(d) ? d.length : 0))
      .catch(() => {});
  }, [pathname]);

  const logout = () => { clearSession(); router.push("/login"); };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Sora', sans-serif; background: #f1f5f9; color: #0f172a; -webkit-font-smoothing: antialiased; }

        .admin-shell { display: flex; min-height: 100vh; }

        /* SIDEBAR */
        .admin-sidebar {
          width: ${collapsed ? "64px" : "240px"}; flex-shrink: 0;
          background: #0f172a; display: flex; flex-direction: column;
          transition: width .25s ease; overflow: hidden;
          position: sticky; top: 0; height: 100vh;
        }
        .sidebar-logo {
          padding: ${collapsed ? "20px 14px" : "20px 20px"};
          border-bottom: 1px solid rgba(255,255,255,0.07);
          display: flex; align-items: center; gap: 10px; min-height: 64px;
        }
        .logo-mark {
          width: 34px; height: 34px; border-radius: 9px; flex-shrink: 0;
          background: linear-gradient(135deg,#2563eb,#0891b2);
          display: grid; place-items: center; font-size: 13px; font-weight: 700;
          color: #fff; font-family: 'DM Mono',monospace;
        }
        .logo-text { opacity: ${collapsed ? "0" : "1"}; transition: opacity .2s; white-space: nowrap; overflow: hidden; }
        .logo-name { font-size: 14px; font-weight: 700; color: #fff; }
        .logo-role { font-size: 10px; color: #475569; }

        .sidebar-nav { flex: 1; padding: 12px 8px; display: flex; flex-direction: column; gap: 2px; }
        .nav-item {
          display: flex; align-items: center; gap: 10px;
          padding: ${collapsed ? "10px 13px" : "10px 14px"}; border-radius: 10px;
          font-size: 13px; font-weight: 500; color: #94a3b8;
          text-decoration: none; transition: all .15s; cursor: pointer;
          border: none; background: none; width: 100%; text-align: left;
          position: relative; white-space: nowrap;
        }
        .nav-item:hover { background: rgba(255,255,255,0.06); color: #e2e8f0; }
        .nav-item.active { background: rgba(37,99,235,0.2); color: #60a5fa; font-weight: 600; }
        .nav-icon { font-size: 14px; flex-shrink: 0; width: 16px; text-align: center; font-family: 'DM Mono',monospace; }
        .nav-label { opacity: ${collapsed ? "0" : "1"}; transition: opacity .15s; overflow: hidden; }
        .nav-badge {
          margin-left: auto; background: #ef4444; color: #fff;
          font-size: 10px; font-weight: 700; font-family: 'DM Mono',monospace;
          padding: 2px 7px; border-radius: 100px; flex-shrink: 0;
          opacity: ${collapsed ? "0" : "1"};
        }

        .sidebar-collapse {
          margin: 8px; padding: 8px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.08);
          background: transparent; color: #475569; cursor: pointer; font-size: 16px;
          display: flex; align-items: center; justify-content: center; transition: all .15s;
        }
        .sidebar-collapse:hover { background: rgba(255,255,255,0.06); color: #94a3b8; }

        .sidebar-bottom { padding: 12px 8px; border-top: 1px solid rgba(255,255,255,0.07); }
        .logout-btn {
          display: flex; align-items: center; gap: 10px; width: 100%;
          padding: 10px 14px; border-radius: 10px; border: none; background: transparent;
          color: #64748b; font-size: 13px; font-weight: 500; font-family: 'Sora',sans-serif;
          cursor: pointer; transition: all .15s; white-space: nowrap;
        }
        .logout-btn:hover { background: rgba(239,68,68,0.1); color: #f87171; }

        /* MAIN */
        .admin-main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
        .admin-topbar {
          height: 64px; background: rgba(255,255,255,0.95); backdrop-filter: blur(12px);
          border-bottom: 1px solid #e2e8f0; padding: 0 32px;
          display: flex; align-items: center; justify-content: space-between;
          position: sticky; top: 0; z-index: 40;
        }
        .topbar-title { font-size: 18px; font-weight: 700; color: #0f172a; }
        .topbar-right { display: flex; align-items: center; gap: 12px; }
        .topbar-notif {
          position: relative; width: 36px; height: 36px; border-radius: 10px;
          border: 1px solid #e2e8f0; background: #fff; display: grid; place-items: center;
          cursor: pointer; font-size: 16px; transition: all .15s;
        }
        .topbar-notif:hover { border-color: #2563eb; background: #eff6ff; }
        .notif-dot { position: absolute; top: 6px; right: 6px; width: 8px; height: 8px; background: #ef4444; border-radius: 50%; border: 2px solid #fff; }
        .admin-avatar { width: 36px; height: 36px; border-radius: 50%; background: linear-gradient(135deg,#2563eb,#0891b2); display: grid; place-items: center; font-size: 12px; font-weight: 700; color: #fff; font-family: 'DM Mono',monospace; }

        .admin-content { flex: 1; padding: 32px; overflow-y: auto; }

        @media (max-width: 768px) {
          .admin-sidebar { position: fixed; z-index: 100; height: 100vh; }
          .admin-content { padding: 16px; }
        }
      `}</style>

      <div className="admin-shell">
        <aside className="admin-sidebar">
          <div className="sidebar-logo">
            <div className="logo-mark">SH</div>
            <div className="logo-text">
              <div className="logo-name">StudentHub</div>
              <div className="logo-role">Admin Panel</div>
            </div>
          </div>

          <nav className="sidebar-nav">
            {NAV.map(n => (
              <button
                key={n.href}
                className={`nav-item${pathname === n.href ? " active" : ""}`}
                onClick={() => router.push(n.href)}
              >
                <span className="nav-icon">{n.icon}</span>
                <span className="nav-label">{n.label}</span>
                {n.badge && pendingCount > 0 && (
                  <span className="nav-badge">{pendingCount}</span>
                )}
              </button>
            ))}
          </nav>

          <div className="sidebar-bottom">
            <button className="logout-btn" onClick={logout}>
              <span style={{ fontSize: 14 }}>⎋</span>
              <span className="nav-label">Logout</span>
            </button>
          </div>

          <button className="sidebar-collapse" onClick={() => setCollapsed(c => !c)}>
            {collapsed ? "→" : "←"}
          </button>
        </aside>

        <div className="admin-main">
          <div className="admin-topbar">
            <div className="topbar-title">
              {NAV.find(n => n.href === pathname)?.label ?? "Admin Panel"}
            </div>
            <div className="topbar-right">
              <div className="topbar-notif" onClick={() => router.push("/admin/requests")}>
                🔔
                {pendingCount > 0 && <span className="notif-dot" />}
              </div>
              <div className="admin-avatar">AD</div>
            </div>
          </div>
          <div className="admin-content">{children}</div>
        </div>
      </div>
    </>
  );
}
