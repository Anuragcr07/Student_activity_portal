"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

// ── clear session helper (inline to avoid import issues) ──────────────────────
function clearSession() {
  localStorage.removeItem("auth_token");
  localStorage.removeItem("user_role");
  document.cookie = "auth_token=; path=/; max-age=0";
  document.cookie = "onboarding_complete=; path=/; max-age=0";
}

// ── Nav items ─────────────────────────────────────────────────────────────────
const NAV = [
  { href: "/admin",          label: "Overview",          icon: "◈" },
  { href: "/admin/requests", label: "Join Requests",     icon: "◉", badge: true },
  { href: "/admin/students", label: "All Students",      icon: "◆" },
  { href: "/admin/reports",  label: "Reports",           icon: "◎" },
  { href: "/admin/content",  label: "Dashboard Content", icon: "▣" },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [pending, setPending] = useState(0);
  const [collapsed, setCollapsed] = useState(false);
  const [adminName, setAdminName] = useState("Admin");

  // Load pending count + admin name
  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token || !process.env.NEXT_PUBLIC_API_URL) return;

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/requests?status=pending`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(d => setPending(Array.isArray(d) ? d.length : 0))
      .catch(() => {});
  }, [pathname]);

  const logout = () => {
    clearSession();
    router.push("/login");
  };

  const currentPage = NAV.find(n => n.href === pathname)?.label ?? "Admin";
  const sideW = collapsed ? 64 : 240;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: 'Sora', sans-serif; background: #f1f5f9; color: #0f172a; -webkit-font-smoothing: antialiased; }

        .admin-shell { display: flex; min-height: 100vh; }

        /* ── Sidebar ── */
        .sidebar {
          background: #0c1a2e; display: flex; flex-direction: column;
          transition: width .25s ease; overflow: hidden;
          position: sticky; top: 0; height: 100vh; flex-shrink: 0;
        }
        .sidebar-logo {
          display: flex; align-items: center; gap: 10px; min-height: 64px;
          padding: 0 18px; border-bottom: 1px solid rgba(255,255,255,0.06);
          flex-shrink: 0;
        }
        .logo-mark {
          width: 34px; height: 34px; border-radius: 9px; flex-shrink: 0;
          background: linear-gradient(135deg,#185FA5,#0891b2);
          display: grid; place-items: center; font-size: 13px; font-weight: 700;
          color: #fff; font-family: 'DM Mono',monospace; letter-spacing: -0.5px;
          box-shadow: 0 4px 12px rgba(24,95,165,0.35);
        }
        .logo-text-wrap { overflow: hidden; white-space: nowrap; transition: opacity .2s; }
        .logo-name { font-size: 14px; font-weight: 700; color: #fff; letter-spacing: -0.3px; }
        .logo-sub  { font-size: 10px; color: #475569; margin-top: 1px; }

        .nav-wrap { flex: 1; padding: 12px 8px; display: flex; flex-direction: column; gap: 2px; overflow-y: auto; }
        .nav-section-label { font-size: 9px; font-weight: 700; color: #334155; letter-spacing: 1.5px; text-transform: uppercase; padding: 8px 10px 4px; overflow: hidden; white-space: nowrap; }

        .nav-item {
          display: flex; align-items: center; gap: 9px; padding: 9px 10px;
          border-radius: 9px; cursor: pointer; font-size: 13px; font-weight: 500;
          color: #64748b; transition: all .15s; border: none; background: none;
          width: 100%; text-align: left; position: relative; white-space: nowrap;
          font-family: 'Sora', sans-serif;
        }
        .nav-item:hover { background: rgba(255,255,255,0.06); color: #e2e8f0; }
        .nav-item.active { background: rgba(24,95,165,0.25); color: #60a5fa; font-weight: 600; }
        .nav-item.active::before {
          content: ''; position: absolute; left: 0; top: 20%; bottom: 20%;
          width: 3px; border-radius: 0 3px 3px 0; background: #378ADD;
        }
        .nav-icon { font-size: 13px; width: 18px; text-align: center; flex-shrink: 0; font-family: 'DM Mono',monospace; }
        .nav-label { overflow: hidden; white-space: nowrap; transition: opacity .15s; }
        .nav-badge {
          margin-left: auto; background: #ef4444; color: #fff; font-size: 10px;
          font-weight: 700; font-family: 'DM Mono',monospace; padding: 2px 7px;
          border-radius: 100px; flex-shrink: 0; transition: opacity .15s;
        }

        .sidebar-bottom { padding: 10px 8px; border-top: 1px solid rgba(255,255,255,0.06); flex-shrink: 0; }
        .sidebar-user {
          display: flex; align-items: center; gap: 9px; padding: 8px 10px;
          border-radius: 9px; margin-bottom: 4px; overflow: hidden;
        }
        .user-av {
          width: 30px; height: 30px; border-radius: 50%; flex-shrink: 0;
          background: linear-gradient(135deg,#185FA5,#0891b2);
          display: grid; place-items: center; font-size: 11px; font-weight: 700;
          color: #fff; font-family: 'DM Mono',monospace;
        }
        .user-info { overflow: hidden; white-space: nowrap; }
        .user-name  { font-size: 12px; font-weight: 600; color: #e2e8f0; }
        .user-role  { font-size: 10px; color: #475569; }

        .logout-btn {
          display: flex; align-items: center; gap: 9px; width: 100%;
          padding: 9px 10px; border-radius: 9px; border: none; background: transparent;
          color: #475569; font-size: 13px; font-weight: 500; font-family: 'Sora',sans-serif;
          cursor: pointer; transition: all .15s; white-space: nowrap; text-align: left;
        }
        .logout-btn:hover { background: rgba(239,68,68,0.12); color: #f87171; }

        .collapse-btn {
          display: flex; align-items: center; justify-content: center;
          padding: 8px; margin: 0 8px 8px; border-radius: 8px;
          border: 0.5px solid rgba(255,255,255,0.08); background: transparent;
          color: #334155; cursor: pointer; font-size: 14px; transition: all .15s;
          flex-shrink: 0;
        }
        .collapse-btn:hover { background: rgba(255,255,255,0.06); color: #64748b; }

        /* ── Main ── */
        .admin-main { flex: 1; min-width: 0; display: flex; flex-direction: column; }

        .topbar {
          height: 64px; background: rgba(255,255,255,0.97); backdrop-filter: blur(8px);
          border-bottom: 0.5px solid #e2e8f0; padding: 0 28px;
          display: flex; align-items: center; justify-content: space-between;
          position: sticky; top: 0; z-index: 40; flex-shrink: 0;
        }
        .topbar-left { display: flex; align-items: center; gap: 10px; }
        .topbar-title { font-size: 16px; font-weight: 700; color: #0f172a; letter-spacing: -0.3px; }
        .topbar-right { display: flex; align-items: center; gap: 10px; }
        .topbar-icon-btn {
          position: relative; width: 36px; height: 36px; border-radius: 10px;
          border: 0.5px solid #e2e8f0; background: #fff; display: grid;
          place-items: center; cursor: pointer; font-size: 15px; transition: all .15s;
        }
        .topbar-icon-btn:hover { border-color: #185FA5; background: #E6F1FB; }
        .notif-dot { position: absolute; top: 7px; right: 7px; width: 7px; height: 7px; background: #ef4444; border-radius: 50%; border: 1.5px solid #fff; }
        .topbar-av {
          width: 36px; height: 36px; border-radius: 50%;
          background: linear-gradient(135deg,#185FA5,#0891b2);
          display: grid; place-items: center; font-size: 12px; font-weight: 700;
          color: #fff; font-family: 'DM Mono',monospace; cursor: pointer;
          box-shadow: 0 2px 8px rgba(24,95,165,0.3);
        }
        .breadcrumb { font-size: 12px; color: #94a3b8; }
        .breadcrumb span { color: #475569; }

        .page-content { flex: 1; padding: 28px; overflow-y: auto; }

        @media (max-width: 768px) {
          .sidebar { position: fixed; z-index: 100; height: 100vh; }
          .admin-main { margin-left: 64px; }
          .page-content { padding: 16px; }
        }
      `}</style>

      <div className="admin-shell">
        {/* ── Sidebar ────────────────────────────────────────────────── */}
        <aside className="sidebar" style={{ width: sideW }}>
          {/* Logo */}
          <div className="sidebar-logo">
            <div className="logo-mark">SH</div>
            {!collapsed && (
              <div className="logo-text-wrap">
                <div className="logo-name">StudentHub</div>
                <div className="logo-sub">Admin Panel</div>
              </div>
            )}
          </div>

          {/* Nav */}
          <nav className="nav-wrap">
            {!collapsed && <div className="nav-section-label">Navigation</div>}
            {NAV.map(n => {
              const isActive = pathname === n.href;
              return (
                <button
                  key={n.href}
                  className={`nav-item${isActive ? " active" : ""}`}
                  onClick={() => router.push(n.href)}
                  title={collapsed ? n.label : undefined}
                >
                  <span className="nav-icon">{n.icon}</span>
                  {!collapsed && <span className="nav-label">{n.label}</span>}
                  {!collapsed && n.badge && pending > 0 && (
                    <span className="nav-badge">{pending}</span>
                  )}
                  {/* Collapsed badge dot */}
                  {collapsed && n.badge && pending > 0 && (
                    <span style={{ position: "absolute", top: 6, right: 6, width: 7, height: 7, background: "#ef4444", borderRadius: "50%", border: "1.5px solid #0c1a2e" }} />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Bottom: user + logout + collapse */}
          <div className="sidebar-bottom">
            {!collapsed && (
              <div className="sidebar-user">
                <div className="user-av">AD</div>
                <div className="user-info">
                  <div className="user-name">Admin</div>
                  <div className="user-role">IT Department</div>
                </div>
              </div>
            )}
            <button className="logout-btn" onClick={logout} title={collapsed ? "Logout" : undefined}>
              <span style={{ fontSize: 13, flexShrink: 0 }}>⎋</span>
              {!collapsed && <span>Logout</span>}
            </button>
            <button className="collapse-btn" onClick={() => setCollapsed(c => !c)} title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
              {collapsed ? "→" : "←"}
            </button>
          </div>
        </aside>

        {/* ── Main area ──────────────────────────────────────────────── */}
        <div className="admin-main">
          {/* Topbar */}
          <header className="topbar">
            <div className="topbar-left">
              <div className="topbar-title">{currentPage}</div>
              {/* Breadcrumb for nested pages */}
              {pathname !== "/admin" && (
                <span className="breadcrumb">/ <span>{currentPage}</span></span>
              )}
            </div>
            <div className="topbar-right">
              <div className="topbar-icon-btn" onClick={() => router.push("/admin/requests")}>
                🔔
                {pending > 0 && <span className="notif-dot" />}
              </div>
              <div className="topbar-av">AD</div>
            </div>
          </header>

          {/* Page content */}
          <main className="page-content">
            {children}
          </main>
        </div>
      </div>
    </>
  );
}
