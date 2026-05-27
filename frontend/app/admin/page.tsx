"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";

// ── Types ─────────────────────────────────────────────────────────────────────
interface OverviewStats {
  totalStudents: number;
  onboardingDone: number;
  pendingRequests: number;
  totalTechEvents: number;
  totalCertifications: number;
  totalAchievements: number;
  hackathonWinners: number;
  avgCgpa: number;
  byClass: { class: string; count: number }[];
  topSkills: { skill: string; count: number }[];
  recentStudents: {
    name: string; email: string; class: string;
    createdAt: string; onboardingDone: boolean;
  }[];
  monthlyRegistrations: { month: string; count: number }[];
}

// ── Mock data (shown until backend is connected) ───────────────────────────────
const MOCK: OverviewStats = {
  totalStudents: 124,
  onboardingDone: 89,
  pendingRequests: 6,
  totalTechEvents: 213,
  totalCertifications: 178,
  totalAchievements: 94,
  hackathonWinners: 31,
  avgCgpa: 7.8,
  byClass: [
    { class: "FY-IT", count: 38 },
    { class: "SY-IT", count: 32 },
    { class: "TE-IT", count: 28 },
    { class: "BE-IT", count: 26 },
  ],
  topSkills: [
    { skill: "Python", count: 68 },
    { skill: "React", count: 54 },
    { skill: "Java", count: 47 },
    { skill: "SQL", count: 43 },
    { skill: "Node.js", count: 39 },
    { skill: "C++", count: 35 },
    { skill: "AWS", count: 28 },
    { skill: "Docker", count: 21 },
  ],
  recentStudents: [
    { name: "Anurag Sharma", email: "anurag@it.edu", class: "TE-IT", createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(), onboardingDone: true },
    { name: "Priya Mehta", email: "priya@it.edu", class: "BE-IT", createdAt: new Date(Date.now() - 1000 * 60 * 80).toISOString(), onboardingDone: true },
    { name: "Rohit Kumar", email: "rohit@it.edu", class: "SY-IT", createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(), onboardingDone: false },
    { name: "Sneha Patil", email: "sneha@it.edu", class: "FY-IT", createdAt: new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString(), onboardingDone: false },
    { name: "Dev Raut", email: "dev@it.edu", class: "TE-IT", createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(), onboardingDone: true },
    { name: "Kavya Desai", email: "kavya@it.edu", class: "BE-IT", createdAt: new Date(Date.now() - 1000 * 60 * 60 * 30).toISOString(), onboardingDone: true },
  ],
  monthlyRegistrations: [
    { month: "Sep", count: 8 }, { month: "Oct", count: 14 }, { month: "Nov", count: 22 },
    { month: "Dec", count: 11 }, { month: "Jan", count: 19 }, { month: "Feb", count: 28 },
    { month: "Mar", count: 22 },
  ],
};

// ── Animated counter ──────────────────────────────────────────────────────────
function useCounter(target: number, duration = 1000) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let startTimestamp: number | null = null;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      setVal(Math.floor(progress * target));
      if (progress < 1) {
        window.requestAnimationFrame(step);
      }
    };
    window.requestAnimationFrame(step);
  }, [target, duration]); // This ensures it reruns when 'target' changes from 0 to actual data

  return val;
}
// ── KPI Card ──────────────────────────────────────────────────────────────────
function KpiCard({ label, value, sub, accent, icon, onClick }: {
  label: string; value: number; sub: string; accent: string; icon: string; onClick?: () => void;
}) {
  const animated = useCounter(value);
  return (
    <div
      onClick={onClick}
      style={{
        background: "#fff", borderRadius: 14, border: "0.5px solid #e2e8f0",
        padding: "20px 20px 18px", cursor: onClick ? "pointer" : "default",
        transition: "border-color .15s, box-shadow .15s", position: "relative", overflow: "hidden",
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.borderColor = "#94a3b8";
        if (onClick) (e.currentTarget as HTMLDivElement).style.boxShadow = "0 4px 16px rgba(0,0,0,0.06)";
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.borderColor = "#e2e8f0";
        (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
      }}
    >
      {/* Colored top bar */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: accent, borderRadius: "14px 14px 0 0" }} />
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase" as const, letterSpacing: "0.9px" }}>
          {label}
        </div>
        <div style={{ width: 30, height: 30, borderRadius: 8, background: `${accent}18`, display: "grid", placeItems: "center", fontSize: 15, flexShrink: 0 }}>
          {icon}
        </div>
      </div>
      <div style={{ fontSize: 34, fontWeight: 700, color: "#0f172a", letterSpacing: "-1.5px", lineHeight: 1, fontFamily: "monospace", marginBottom: 6 }}>
        {animated}
      </div>
      <div style={{ fontSize: 12, color: "#94a3b8" }}>{sub}</div>
    </div>
  );
}

// ── Mini bar chart ────────────────────────────────────────────────────────────
function MiniBarChart({ data, color }: { data: { label: string; value: number }[]; color: string }) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 5, height: 72, paddingBottom: 4 }}>
      {data.map(d => (
        <div key={d.label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
          <div style={{ width: "100%", background: `${color}18`, borderRadius: "4px 4px 0 0", overflow: "hidden", height: 56, display: "flex", alignItems: "flex-end" }}>
            <div style={{
              width: "100%", background: color,
              height: `${Math.max(6, (d.value / max) * 56)}px`,
              borderRadius: "4px 4px 0 0", transition: "height 1.2s ease",
            }} />
          </div>
          <div style={{ fontSize: 10, color: "#94a3b8", lineHeight: 1, whiteSpace: "nowrap" }}>{d.label}</div>
        </div>
      ))}
    </div>
  );
}

// ── Donut chart ───────────────────────────────────────────────────────────────
function DonutChart({ done, total, accent }: { done: number; total: number; accent: string }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const r = 38, circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <svg width="92" height="92" viewBox="0 0 92 92" style={{ flexShrink: 0 }}>
        <circle cx="46" cy="46" r={r} fill="none" stroke="#f1f5f9" strokeWidth="10" />
        <circle cx="46" cy="46" r={r} fill="none" stroke={accent} strokeWidth="10"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" transform="rotate(-90 46 46)"
          style={{ transition: "stroke-dashoffset 1.4s ease" }} />
        <text x="46" y="46" textAnchor="middle" dominantBaseline="central"
          style={{ fontSize: 15, fontWeight: 700, fill: "#0f172a", fontFamily: "monospace" }}>
          {pct}%
        </text>
      </svg>
      <div>
        <div style={{ fontSize: 13, color: "#64748b", marginBottom: 6 }}>Profile completion</div>
        <div style={{ fontSize: 14, fontWeight: 600, color: "#0f172a" }}>
          <span style={{ color: accent }}>{done}</span> of {total} done
        </div>
        <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 3 }}>{total - done} pending onboarding</div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function AdminOverviewPage() {
  const router = useRouter();
  const [stats, setStats] = useState<OverviewStats>(MOCK);
  const [loading, setLoading] = useState(false);
  const [usingMock, setUsingMock] = useState(true);
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "all">("30d");

useEffect(() => {
  // Use "token" as that's what your login page saves
  const token = localStorage.getItem("token"); 
  if (!token) return;

  setLoading(true);
  fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/stats`, {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then(r => {
      if (!r.ok) throw new Error("Unauthorized or server error");
      return r.json();
    })
    .then(data => {
      setStats(data);
      setUsingMock(false);
    })
    .catch((err) => {
      console.error("Dashboard fetch failed:", err);
      // Fallback to mock so UI doesn't look empty during dev
      setUsingMock(true); 
    })
    .finally(() => setLoading(false));
}, []);

  const pct = Math.round((stats.onboardingDone / Math.max(stats.totalStudents, 1)) * 100);
  const accentBlue = "#185FA5";
  const accentGreen = "#3B6D11";
  const accentAmber = "#854F0B";
  const accentPurple = "#534AB7";
  const accentTeal = "#0F6E56";
  const accentCoral = "#993C1D";

  const AVATAR_COLORS = [accentBlue, accentGreen, accentPurple, accentCoral, accentTeal, accentAmber];

  const timeAgo = (iso: string) => {
    const diff = (Date.now() - new Date(iso).getTime()) / 1000;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;500;600;700;800&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        body { font-family: 'Sora', sans-serif; }

        @keyframes fadeUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shimmer { to{background-position:-200% 0} }

        .fade { animation: fadeUp .4s ease both; }
        .fade-1 { animation: fadeUp .4s ease .07s both; }
        .fade-2 { animation: fadeUp .4s ease .14s both; }
        .fade-3 { animation: fadeUp .4s ease .21s both; }

        .sk { background: linear-gradient(90deg,#f1f5f9 25%,#e8edf2 50%,#f1f5f9 75%); background-size:200%; animation:shimmer 1.4s infinite; border-radius:10px; }

        .panel { background:#fff; border-radius:14px; border:0.5px solid #e2e8f0; padding:20px; }
        .panel-title { font-size:14px; font-weight:700; color:#0f172a; margin-bottom:16px; display:flex; align-items:center; justify-content:space-between; letter-spacing:-0.2px; }
        .panel-link { font-size:12px; color:#185FA5; cursor:pointer; font-weight:500; }
        .panel-link:hover { text-decoration:underline; }

        .recent-row { display:flex; align-items:center; gap:12px; padding:10px 0; border-bottom:0.5px solid #f8fafc; }
        .recent-row:last-child { border-bottom:none; padding-bottom:0; }
        .av { width:34px; height:34px; border-radius:50%; display:grid; place-items:center; font-size:11px; font-weight:700; color:#fff; font-family:monospace; flex-shrink:0; letter-spacing:0; }

        .skill-row { display:flex; align-items:center; gap:10px; margin-bottom:11px; }
        .skill-row:last-child { margin-bottom:0; }
        .skill-name { font-size:12px; color:#475569; width:76px; flex-shrink:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .skill-track { flex:1; height:6px; background:#f1f5f9; border-radius:3px; overflow:hidden; }
        .skill-fill { height:100%; border-radius:3px; transition:width 1.2s ease; }
        .skill-count { font-size:11px; color:#94a3b8; width:22px; text-align:right; font-family:monospace; }

        .badge { padding:3px 9px; border-radius:100px; font-size:11px; font-weight:600; display:inline-block; }
        .badge-green { background:#EAF3DE; color:#27500A; }
        .badge-warn { background:#FAEEDA; color:#633806; }

        .tr-btn { padding:5px 13px; border-radius:8px; border:0.5px solid #e2e8f0; background:none; font-size:12px; font-family:'Sora',sans-serif; cursor:pointer; color:#64748b; transition:all .15s; font-weight:500; }
        .tr-btn.act, .tr-btn:hover { background:#f8fafc; color:#0f172a; border-color:#94a3b8; }

        .notice { background:#FAEEDA; border:0.5px solid #EF9F27; border-radius:12px; padding:13px 18px; display:flex; align-items:center; gap:12px; margin-bottom:24px; }
        .notice-text-main { font-size:13px; font-weight:700; color:#633806; }
        .notice-text-sub { font-size:12px; color:#854F0B; margin-top:1px; }
        .notice-btn { margin-left:auto; padding:7px 15px; border-radius:8px; border:none; background:#854F0B; color:#FAEEDA; font-size:12px; font-weight:700; font-family:'Sora',sans-serif; cursor:pointer; white-space:nowrap; flex-shrink:0; transition:opacity .15s; }
        .notice-btn:hover { opacity:.85; }

        .mock-badge { display:inline-flex; align-items:center; gap:5px; padding:3px 10px; border-radius:100px; font-size:11px; font-weight:600; background:#FAEEDA; color:#633806; border:0.5px solid #EF9F27; margin-left:10px; }

        .class-row { display:flex; align-items:center; gap:8px; margin-bottom:9px; }
        .class-row:last-child { margin-bottom:0; }
        .class-label { font-size:11px; color:#64748b; width:54px; flex-shrink:0; font-family:monospace; font-weight:500; }
        .class-track { flex:1; height:6px; background:#f1f5f9; border-radius:3px; overflow:hidden; }
        .class-fill { height:100%; border-radius:3px; background:${accentBlue}; transition:width 1.2s ease; }
        .class-count { font-size:11px; color:#94a3b8; width:22px; text-align:right; font-family:monospace; }

        .mini-stat { }
        .mini-stat-label { font-size:11px; color:#94a3b8; margin-bottom:4px; }
        .mini-stat-val { font-size:22px; font-weight:700; font-family:monospace; letter-spacing:-0.8px; }
      `}</style>

      {/* ── Pending banner ─────────────────────────────────────────────── */}
      {stats.pendingRequests > 0 && (
        <div className="notice fade">
          <span style={{ fontSize: 18 }}>🕐</span>
          <div>
            <div className="notice-text-main">
              {stats.pendingRequests} student request{stats.pendingRequests > 1 ? "s" : ""} awaiting approval
            </div>
            <div className="notice-text-sub">Review and approve to send their login links</div>
          </div>
          <button className="notice-btn" onClick={() => router.push("/admin/requests")}>Review now →</button>
        </div>
      )}

      {/* ── Page title + time range ─────────────────────────────────────── */}
      <div className="fade" style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 22 }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ fontSize: 20, fontWeight: 800, color: "#0f172a", letterSpacing: "-0.5px" }}>Overview</div>
            {usingMock && (
              <span className="mock-badge">Sample data — connect API to see real stats</span>
            )}
          </div>
          <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 3 }}>
            {loading ? "Refreshing…" : `${stats.totalStudents} students registered · ${stats.onboardingDone} profiles complete`}
          </div>
        </div>
        <div style={{ display: "flex", gap: 5 }}>
          {(["7d", "30d", "all"] as const).map(r => (
            <button key={r} className={`tr-btn${timeRange === r ? " act" : ""}`} onClick={() => setTimeRange(r)}>
              {r === "7d" ? "7 days" : r === "30d" ? "30 days" : "All time"}
            </button>
          ))}
        </div>
      </div>

      {/* ── KPI Grid ───────────────────────────────────────────────────── */}
      <div className="fade-1" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 13, marginBottom: 16 }}>
        <KpiCard label="Total students"      value={stats.totalStudents}     sub="Registered accounts"     accent={accentBlue}   icon="👥" onClick={() => router.push("/admin/students")} />
        <KpiCard label="Profiles complete"   value={stats.onboardingDone}    sub={`${pct}% completion rate`} accent={accentGreen}  icon="✅" />
        <KpiCard label="Pending requests"    value={stats.pendingRequests}   sub="Awaiting approval"       accent={accentAmber}  icon="🕐" onClick={() => router.push("/admin/requests")} />
        <KpiCard label="Tech participations" value={stats.totalTechEvents}   sub="Hackathons, contests"    accent={accentPurple} icon="⚡" />
        <KpiCard label="Certifications"      value={stats.totalCertifications} sub="Across all students"  accent={accentTeal}   icon="🏅" />
        <KpiCard label="Hackathon winners"   value={stats.hackathonWinners}  sub="First / second place"    accent={accentCoral}  icon="🏆" />
      </div>

      {/* ── Row 2: Completion + Registrations ──────────────────────────── */}
      <div className="fade-2" style={{ display: "grid", gridTemplateColumns: "1fr 1.8fr", gap: 13, marginBottom: 13 }}>

        {/* Donut + by class */}
        <div className="panel">
          <div className="panel-title">Profile completion</div>
          <DonutChart done={stats.onboardingDone} total={stats.totalStudents} accent={accentBlue} />

          <div style={{ marginTop: 20, paddingTop: 16, borderTop: "0.5px solid #f1f5f9" }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: 12 }}>By class</div>
            {stats.byClass.map(bc => (
              <div key={bc.class} className="class-row">
                <div className="class-label">{bc.class}</div>
                <div className="class-track">
                  <div className="class-fill" style={{ width: `${Math.max(6, (bc.count / stats.totalStudents) * 100)}%`, background: accentBlue }} />
                </div>
                <div className="class-count">{bc.count}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Bar chart + mini stats */}
        <div className="panel">
          <div className="panel-title">
            Registrations over time
            <span style={{ fontSize: 11, color: "#94a3b8", fontWeight: 400 }}>
              {timeRange === "7d" ? "last 7 days" : timeRange === "30d" ? "last 30 days" : "all time"}
            </span>
          </div>

          {stats.monthlyRegistrations.length > 0 ? (
            <MiniBarChart
              data={stats.monthlyRegistrations.map(m => ({ label: m.month, value: m.count }))}
              color={accentBlue}
            />
          ) : (
            <div style={{ height: 72, display: "grid", placeItems: "center", color: "#94a3b8", fontSize: 13 }}>No data yet</div>
          )}

          {/* Mini stats row */}
          <div style={{ marginTop: 18, paddingTop: 16, borderTop: "0.5px solid #f1f5f9", display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 0 }}>
            <div className="mini-stat" style={{ borderRight: "0.5px solid #f1f5f9", paddingRight: 16 }}>
              <div className="mini-stat-label">Avg CGPA</div>
              <div className="mini-stat-val" style={{ color: accentBlue }}>{stats.avgCgpa.toFixed(1)}</div>
            </div>
            <div className="mini-stat" style={{ borderRight: "0.5px solid #f1f5f9", padding: "0 16px" }}>
              <div className="mini-stat-label">Achievements</div>
              <div className="mini-stat-val">{stats.totalAchievements}</div>
            </div>
            <div className="mini-stat" style={{ paddingLeft: 16 }}>
              <div className="mini-stat-label">Certifications</div>
              <div className="mini-stat-val" style={{ color: accentGreen }}>{stats.totalCertifications}</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Row 3: Top skills + Recent students ─────────────────────────── */}
      <div className="fade-3" style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 13 }}>

        {/* Top skills */}
        <div className="panel">
          <div className="panel-title">
            Top skills
            <span className="panel-link" onClick={() => router.push("/admin/reports")}>Generate report →</span>
          </div>
          {stats.topSkills.length === 0 ? (
            <div style={{ fontSize: 13, color: "#94a3b8", padding: "20px 0" }}>No skill data yet</div>
          ) : (
            stats.topSkills.slice(0, 8).map((s, i) => {
              const skillColors = [accentBlue, accentPurple, accentTeal, accentCoral, accentGreen, accentAmber, accentBlue, accentPurple];
              return (
                <div key={s.skill} className="skill-row">
                  <div className="skill-name">{s.skill}</div>
                  <div className="skill-track">
                    <div className="skill-fill" style={{ width: `${(s.count / stats.topSkills[0].count) * 100}%`, background: skillColors[i % skillColors.length] }} />
                  </div>
                  <div className="skill-count">{s.count}</div>
                </div>
              );
            })
          )}
        </div>

        {/* Recent students */}
        <div className="panel">
          <div className="panel-title">
            Recently registered
            <span className="panel-link" onClick={() => router.push("/admin/students")}>View all →</span>
          </div>
          {stats.recentStudents.length === 0 ? (
            <div style={{ fontSize: 13, color: "#94a3b8", padding: "20px 0" }}>No students yet</div>
          ) : (
            stats.recentStudents.map(s => {
              const initials = s.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
              const color = AVATAR_COLORS[s.name.charCodeAt(0) % AVATAR_COLORS.length];
              return (
                <div key={s.email} className="recent-row">
                  <div className="av" style={{ background: color }}>{initials}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.name}</div>
                    <div style={{ fontSize: 11, color: "#94a3b8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginTop: 1 }}>{s.email}</div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4, flexShrink: 0 }}>
                    <span className={`badge ${s.onboardingDone ? "badge-green" : "badge-warn"}`}>
                      {s.onboardingDone ? "Complete" : "Pending"}
                    </span>
                    <span style={{ fontSize: 11, color: "#94a3b8" }}>{timeAgo(s.createdAt)}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}
