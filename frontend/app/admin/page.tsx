"use client";
import { useEffect, useState } from "react";

interface Stats {
  totalStudents: number;
  onboardingDone: number;
  pendingRequests: number;
  totalTechEvents: number;
  totalCertifications: number;
  totalAchievements: number;
  byClass: { class: string; count: number }[];
  recentStudents: { name: string; email: string; class: string; createdAt: string }[];
}

export default function AdminHomePage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/stats`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
    })
      .then(r => r.json())
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageSkeleton />;
  if (!stats) return null;

  const completionPct = stats.totalStudents
    ? Math.round((stats.onboardingDone / stats.totalStudents) * 100)
    : 0;

  const kpis = [
    { label: "Total Students", value: stats.totalStudents, icon: "👥", color: "#2563eb", sub: "Registered" },
    { label: "Profiles Complete", value: stats.onboardingDone, icon: "✅", color: "#059669", sub: `${completionPct}% completion` },
    { label: "Pending Requests", value: stats.pendingRequests, icon: "🕐", color: "#d97706", sub: "Awaiting approval" },
    { label: "Tech Participations", value: stats.totalTechEvents, icon: "⚡", color: "#7c3aed", sub: "Across all students" },
    { label: "Certifications", value: stats.totalCertifications, icon: "🏅", color: "#0891b2", sub: "Verified" },
    { label: "Achievements", value: stats.totalAchievements, icon: "🏆", color: "#dc2626", sub: "Recorded" },
  ];

  return (
    <>
      <style>{`
        .kpi-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 16px; margin-bottom: 32px; }
        .kpi-card { background: #fff; border-radius: 18px; padding: 24px; border: 1px solid #f1f5f9; position: relative; overflow: hidden; transition: transform .2s, box-shadow .2s; }
        .kpi-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.07); }
        .kpi-accent { position: absolute; top: 0; left: 0; right: 0; height: 3px; border-radius: 18px 18px 0 0; }
        .kpi-icon { font-size: 24px; margin-bottom: 10px; }
        .kpi-val { font-size: 36px; font-weight: 800; letter-spacing: -1.5px; font-family: 'DM Mono',monospace; color: #0f172a; line-height: 1; }
        .kpi-label { font-size: 13px; font-weight: 600; color: #475569; margin-top: 6px; }
        .kpi-sub { font-size: 11px; color: #94a3b8; margin-top: 2px; }

        .bottom-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 24px; }
        .panel { background: #fff; border-radius: 18px; padding: 24px; border: 1px solid #f1f5f9; }
        .panel-title { font-size: 15px; font-weight: 700; margin-bottom: 20px; display: flex; align-items: center; justify-content: space-between; }
        .panel-link { font-size: 12px; font-weight: 600; color: #2563eb; cursor: pointer; }

        .class-bar-row { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
        .class-label { font-size: 12px; font-weight: 600; color: #475569; width: 56px; flex-shrink: 0; font-family: 'DM Mono',monospace; }
        .bar-track { flex: 1; height: 8px; background: #f1f5f9; border-radius: 4px; overflow: hidden; }
        .bar-fill { height: 100%; border-radius: 4px; background: linear-gradient(90deg,#2563eb,#0891b2); transition: width 1s ease; }
        .class-count { font-size: 12px; font-weight: 700; color: #0f172a; font-family: 'DM Mono',monospace; width: 24px; text-align: right; }

        .recent-row { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid #f8fafc; }
        .recent-row:last-child { border-bottom: none; padding-bottom: 0; }
        .recent-av { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; font-size: 12px; font-weight: 700; color: #fff; font-family: 'DM Mono',monospace; background: linear-gradient(135deg,#2563eb,#0891b2); flex-shrink: 0; }
        .recent-name { font-size: 13px; font-weight: 600; color: #0f172a; }
        .recent-meta { font-size: 11px; color: #94a3b8; }
        .recent-class { margin-left: auto; font-size: 10px; font-weight: 700; padding: 3px 8px; border-radius: 6px; background: #eff6ff; color: #2563eb; }

        .completion-bar-wrap { margin-bottom: 20px; }
        .completion-bar-track { height: 10px; background: #f1f5f9; border-radius: 5px; overflow: hidden; margin-top: 8px; }
        .completion-bar-fill { height: 100%; background: linear-gradient(90deg,#059669,#0891b2); border-radius: 5px; transition: width 1s ease; }
        .completion-nums { display: flex; justify-content: space-between; font-size: 12px; margin-top: 6px; }

        .skeleton { background: linear-gradient(90deg,#f1f5f9 25%,#e2e8f0 50%,#f1f5f9 75%); background-size: 200%; animation: shimmer 1.5s infinite; border-radius: 8px; }
        @keyframes shimmer { to { background-position: -200% 0; } }
        @media (max-width: 900px) { .kpi-grid { grid-template-columns: repeat(2,1fr); } .bottom-grid { grid-template-columns: 1fr; } }
      `}</style>

      <div className="kpi-grid">
        {kpis.map(k => (
          <div key={k.label} className="kpi-card">
            <div className="kpi-accent" style={{ background: k.color }} />
            <div className="kpi-icon">{k.icon}</div>
            <div className="kpi-val">{k.value}</div>
            <div className="kpi-label">{k.label}</div>
            <div className="kpi-sub">{k.sub}</div>
          </div>
        ))}
      </div>

      <div className="bottom-grid">
        {/* Class breakdown */}
        <div className="panel">
          <div className="panel-title">Students by Class</div>
          <div className="completion-bar-wrap">
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
              <span style={{ color: "#64748b" }}>Profile Completion</span>
              <span style={{ fontWeight: 700, color: "#059669" }}>{completionPct}%</span>
            </div>
            <div className="completion-bar-track">
              <div className="completion-bar-fill" style={{ width: `${completionPct}%` }} />
            </div>
            <div className="completion-nums">
              <span style={{ color: "#94a3b8" }}>{stats.onboardingDone} complete</span>
              <span style={{ color: "#94a3b8" }}>{stats.totalStudents - stats.onboardingDone} pending</span>
            </div>
          </div>
          {stats.byClass.map(bc => (
            <div key={bc.class} className="class-bar-row">
              <div className="class-label">{bc.class}</div>
              <div className="bar-track">
                <div className="bar-fill" style={{ width: `${Math.max(5, (bc.count / stats.totalStudents) * 100)}%` }} />
              </div>
              <div className="class-count">{bc.count}</div>
            </div>
          ))}
        </div>

        {/* Recent students */}
        <div className="panel">
          <div className="panel-title">
            Recently Registered
            <span className="panel-link" onClick={() => window.location.href = "/admin/students"}>View all →</span>
          </div>
          {stats.recentStudents.map(s => (
            <div key={s.email} className="recent-row">
              <div className="recent-av">{s.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}</div>
              <div>
                <div className="recent-name">{s.name}</div>
                <div className="recent-meta">{s.email}</div>
              </div>
              <div className="recent-class">{s.class}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function PageSkeleton() {
  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 32 }}>
        {[...Array(6)].map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 120 }} />
        ))}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        <div className="skeleton" style={{ height: 320 }} />
        <div className="skeleton" style={{ height: 320 }} />
      </div>
    </div>
  );
}
