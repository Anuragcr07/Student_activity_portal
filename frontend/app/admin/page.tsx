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
  byClass: { class: string; count: number }[];
  topSkills: { skill: string; count: number }[];
  recentStudents: { name: string; email: string; class: string; createdAt: string; onboardingDone: boolean }[];
  monthlyRegistrations: { month: string; count: number }[];
  hackathonWinners: number;
  avgCgpa: number;
}

// ── Animated counter ──────────────────────────────────────────────────────────
function useCounter(target: number, duration = 1200) {
  const [val, setVal] = useState(0);
  const started = useRef(false);
  useEffect(() => {
    if (target === 0 || started.current) return;
    started.current = true;
    const steps = 50;
    const inc = target / steps;
    let cur = 0;
    const t = setInterval(() => {
      cur = Math.min(cur + inc, target);
      setVal(Math.round(cur));
      if (cur >= target) clearInterval(t);
    }, duration / steps);
    return () => clearInterval(t);
  }, [target, duration]);
  return val;
}

// ── Inline bar chart (no library needed) ─────────────────────────────────────
function MiniBarChart({ data, color }: { data: { label: string; value: number }[]; color: string }) {
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 64, padding: "0 4px" }}>
      {data.map(d => (
        <div key={d.label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <div style={{ width: "100%", background: `${color}22`, borderRadius: 4, overflow: "hidden", height: 52, display: "flex", alignItems: "flex-end" }}>
            <div style={{
              width: "100%", background: color, borderRadius: 4,
              height: `${Math.max(4, (d.value / max) * 52)}px`,
              transition: "height 1s ease",
            }} />
          </div>
          <div style={{ fontSize: 10, color: "var(--color-text-tertiary)", textAlign: "center", lineHeight: 1.2 }}>{d.label}</div>
        </div>
      ))}
    </div>
  );
}

// ── Donut chart ───────────────────────────────────────────────────────────────
function DonutChart({ done, total }: { done: number; total: number }) {
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;
  const r = 36, circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
      <svg width="88" height="88" viewBox="0 0 88 88">
        <circle cx="44" cy="44" r={r} fill="none" stroke="var(--color-border-tertiary)" strokeWidth="10" />
        <circle cx="44" cy="44" r={r} fill="none" stroke="#378ADD" strokeWidth="10"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" transform="rotate(-90 44 44)"
          style={{ transition: "stroke-dashoffset 1.2s ease" }} />
        <text x="44" y="44" textAnchor="middle" dominantBaseline="central"
          style={{ fontSize: 16, fontWeight: 500, fill: "var(--color-text-primary)", fontFamily: "var(--font-mono)" }}>
          {pct}%
        </text>
      </svg>
      <div>
        <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 4 }}>Profile completion</div>
        <div style={{ fontSize: 13 }}><span style={{ color: "#378ADD", fontWeight: 500 }}>{done}</span> of <span style={{ fontWeight: 500 }}>{total}</span> complete</div>
        <div style={{ fontSize: 12, color: "var(--color-text-tertiary)", marginTop: 2 }}>{total - done} pending onboarding</div>
      </div>
    </div>
  );
}

// ── KPI Card ──────────────────────────────────────────────────────────────────
function KpiCard({ label, value, sub, accent, icon, onClick }:
  { label: string; value: number; sub: string; accent: string; icon: string; onClick?: () => void }) {
  const animated = useCounter(value);
  return (
    <div onClick={onClick} style={{
      background: "var(--color-background-primary)", borderRadius: "var(--border-radius-lg)",
      border: `0.5px solid var(--color-border-tertiary)`, padding: "18px 20px",
      cursor: onClick ? "pointer" : "default", transition: "border-color .15s",
      position: "relative", overflow: "hidden",
    }}
      onMouseEnter={e => onClick && ((e.currentTarget as HTMLDivElement).style.borderColor = "var(--color-border-secondary)")}
      onMouseLeave={e => ((e.currentTarget as HTMLDivElement).style.borderColor = "var(--color-border-tertiary)")}
    >
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: accent, borderRadius: "var(--border-radius-lg) var(--border-radius-lg) 0 0" }} />
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 12 }}>
        <div style={{ fontSize: 11, fontWeight: 500, color: "var(--color-text-tertiary)", textTransform: "uppercase", letterSpacing: "0.8px" }}>{label}</div>
        <div style={{ width: 28, height: 28, borderRadius: "var(--border-radius-md)", background: `${accent}18`, display: "grid", placeItems: "center", fontSize: 14 }}>{icon}</div>
      </div>
      <div style={{ fontSize: 32, fontWeight: 500, color: "var(--color-text-primary)", letterSpacing: "-1px", lineHeight: 1, fontFamily: "var(--font-mono)", marginBottom: 6 }}>{animated}</div>
      <div style={{ fontSize: 12, color: "var(--color-text-tertiary)" }}>{sub}</div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function AdminOverviewPage() {
  const router = useRouter();
  const [stats, setStats] = useState<OverviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "all">("30d");

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/stats?range=${timeRange}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => { if (!r.ok) throw new Error("Failed"); return r.json(); })
      .then(setStats)
      .catch(() => setError("Could not load stats"))
      .finally(() => setLoading(false));
  }, [timeRange]);

  if (error) return (
    <div style={{ padding: 40, textAlign: "center", color: "var(--color-text-danger)" }}>
      <div style={{ fontSize: 32, marginBottom: 12 }}>⚠</div>
      <div style={{ fontWeight: 500 }}>{error}</div>
      <button style={{ marginTop: 16 }} onClick={() => window.location.reload()}>Retry</button>
    </div>
  );

  const completionPct = stats ? Math.round((stats.onboardingDone / Math.max(stats.totalStudents, 1)) * 100) : 0;

  return (
    <>
      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(12px) } to { opacity:1; transform:translateY(0) } }
        .ov-section { animation: fadeUp .4s ease both; }
        .sk { background: linear-gradient(90deg, var(--color-border-tertiary) 25%, var(--color-background-secondary) 50%, var(--color-border-tertiary) 75%); background-size: 200%; animation: shimmer 1.4s infinite; border-radius: var(--border-radius-md); }
        @keyframes shimmer { to { background-position: -200% 0 } }
        .recent-row { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 0.5px solid var(--color-border-tertiary); }
        .recent-row:last-child { border-bottom: none; padding-bottom: 0; }
        .av { width: 32px; height: 32px; border-radius: 50%; display: grid; place-items: center; font-size: 11px; font-weight: 500; color: #fff; font-family: var(--font-mono); flex-shrink: 0; }
        .skill-bar { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
        .skill-track { flex: 1; height: 6px; background: var(--color-background-secondary); border-radius: 3px; overflow: hidden; }
        .skill-fill { height: 100%; background: #378ADD; border-radius: 3px; transition: width 1s ease; }
        .panel { background: var(--color-background-primary); border-radius: var(--border-radius-lg); border: 0.5px solid var(--color-border-tertiary); padding: 20px; }
        .panel-title { font-size: 14px; font-weight: 500; color: var(--color-text-primary); margin-bottom: 16px; display: flex; align-items: center; justify-content: space-between; }
        .panel-link { font-size: 12px; color: var(--color-text-info); cursor: pointer; font-weight: 400; }
        .panel-link:hover { text-decoration: underline; }
        .badge { padding: 2px 8px; border-radius: 100px; font-size: 11px; font-weight: 500; display: inline-block; }
        .badge-blue { background: var(--color-background-info); color: var(--color-text-info); }
        .badge-green { background: var(--color-background-success); color: var(--color-text-success); }
        .badge-warn { background: var(--color-background-warning); color: var(--color-text-warning); }
        .tr-btn { padding: 5px 12px; border-radius: var(--border-radius-md); border: 0.5px solid var(--color-border-secondary); background: none; font-size: 12px; font-family: var(--font-sans); cursor: pointer; color: var(--color-text-secondary); transition: all .15s; }
        .tr-btn.active, .tr-btn:hover { background: var(--color-background-secondary); color: var(--color-text-primary); }
        .notice-card { background: var(--color-background-warning); border: 0.5px solid var(--color-border-warning); border-radius: var(--border-radius-lg); padding: 14px 18px; display: flex; align-items: center; gap: 12px; margin-bottom: 24px; }
        .notice-card button { margin-left: auto; padding: 6px 14px; border-radius: var(--border-radius-md); border: none; background: #BA7517; color: #fff; font-size: 12px; font-weight: 500; font-family: var(--font-sans); cursor: pointer; }
      `}</style>

      {/* Pending notice banner */}
      {!loading && stats && stats.pendingRequests > 0 && (
        <div className="notice-card ov-section">
          <span style={{ fontSize: 16 }}>🕐</span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, color: "#633806" }}>
              {stats.pendingRequests} student request{stats.pendingRequests > 1 ? "s" : ""} awaiting review
            </div>
            <div style={{ fontSize: 12, color: "#854F0B" }}>Review and approve to send login links</div>
          </div>
          <button onClick={() => router.push("/admin/requests")}>Review now →</button>
        </div>
      )}

      {/* Time range selector */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 500, color: "var(--color-text-primary)" }}>Overview</div>
          <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginTop: 2 }}>
            {loading ? "Loading…" : `${stats?.totalStudents ?? 0} students registered`}
          </div>
        </div>
        <div style={{ display: "flex", gap: 6 }}>
          {(["7d", "30d", "all"] as const).map(r => (
            <button key={r} className={`tr-btn${timeRange === r ? " active" : ""}`} onClick={() => setTimeRange(r)}>
              {r === "7d" ? "7 days" : r === "30d" ? "30 days" : "All time"}
            </button>
          ))}
        </div>
      </div>

      {/* KPI grid */}
      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 24 }}>
          {[...Array(6)].map((_, i) => <div key={i} className="sk" style={{ height: 110 }} />)}
        </div>
      ) : (
        <div className="ov-section" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 24 }}>
          <KpiCard label="Total students" value={stats!.totalStudents} sub="Registered accounts" accent="#378ADD" icon="👥" onClick={() => router.push("/admin/students")} />
          <KpiCard label="Profiles complete" value={stats!.onboardingDone} sub={`${completionPct}% completion rate`} accent="#639922" icon="✅" />
          <KpiCard label="Pending requests" value={stats!.pendingRequests} sub="Awaiting approval" accent="#BA7517" icon="🕐" onClick={() => router.push("/admin/requests")} />
          <KpiCard label="Tech participations" value={stats!.totalTechEvents} sub="Hackathons, contests" accent="#7F77DD" icon="⚡" />
          <KpiCard label="Certifications" value={stats!.totalCertifications} sub="Across all students" accent="#0F6E56" icon="🏅" />
          <KpiCard label="Hackathon winners" value={stats!.hackathonWinners} sub="First / second place" accent="#D85A30" icon="🏆" />
        </div>
      )}

      {/* Row 2: completion donut + monthly registrations */}
      <div className="ov-section" style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: 16, marginBottom: 16, animationDelay: "80ms" }}>
        <div className="panel">
          <div className="panel-title">Profile completion</div>
          {loading ? <div className="sk" style={{ height: 88 }} /> : (
            <DonutChart done={stats!.onboardingDone} total={stats!.totalStudents} />
          )}
          {!loading && stats && (
            <div style={{ marginTop: 20, paddingTop: 16, borderTop: "0.5px solid var(--color-border-tertiary)" }}>
              <div style={{ fontSize: 12, color: "var(--color-text-tertiary)", marginBottom: 10 }}>By class</div>
              {stats.byClass.map(bc => (
                <div key={bc.class} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                  <div style={{ fontSize: 11, color: "var(--color-text-secondary)", width: 52, flexShrink: 0, fontFamily: "var(--font-mono)" }}>{bc.class}</div>
                  <div style={{ flex: 1, height: 6, background: "var(--color-background-secondary)", borderRadius: 3, overflow: "hidden" }}>
                    <div style={{ height: "100%", background: "#378ADD", borderRadius: 3, width: `${Math.max(4, (bc.count / stats.totalStudents) * 100)}%`, transition: "width 1s ease" }} />
                  </div>
                  <div style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--color-text-secondary)", width: 20, textAlign: "right" }}>{bc.count}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel">
          <div className="panel-title">
            Registrations over time
            <span style={{ fontSize: 12, color: "var(--color-text-tertiary)", fontWeight: 400 }}>past {timeRange === "7d" ? "7 days" : timeRange === "30d" ? "30 days" : "all time"}</span>
          </div>
          {loading ? <div className="sk" style={{ height: 96 }} /> : (
            stats!.monthlyRegistrations.length > 0 ? (
              <MiniBarChart
                data={stats!.monthlyRegistrations.map(m => ({ label: m.month, value: m.count }))}
                color="#378ADD"
              />
            ) : (
              <div style={{ height: 96, display: "grid", placeItems: "center", color: "var(--color-text-tertiary)", fontSize: 13 }}>No data for this period</div>
            )
          )}
          {!loading && stats && (
            <div style={{ marginTop: 16, paddingTop: 16, borderTop: "0.5px solid var(--color-border-tertiary)", display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
              <div>
                <div style={{ fontSize: 11, color: "var(--color-text-tertiary)", marginBottom: 4 }}>Avg CGPA</div>
                <div style={{ fontSize: 20, fontWeight: 500, fontFamily: "var(--font-mono)", color: "#378ADD" }}>{stats.avgCgpa.toFixed(1)}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: "var(--color-text-tertiary)", marginBottom: 4 }}>Total achievements</div>
                <div style={{ fontSize: 20, fontWeight: 500, fontFamily: "var(--font-mono)" }}>{stats.totalAchievements}</div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: "var(--color-text-tertiary)", marginBottom: 4 }}>Certifications</div>
                <div style={{ fontSize: 20, fontWeight: 500, fontFamily: "var(--font-mono)", color: "#639922" }}>{stats.totalCertifications}</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Row 3: top skills + recent students */}
      <div className="ov-section" style={{ display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 16, animationDelay: "160ms" }}>
        <div className="panel">
          <div className="panel-title">
            Top skills
            <span className="panel-link" onClick={() => router.push("/admin/reports")}>Generate report →</span>
          </div>
          {loading ? (
            [...Array(6)].map((_, i) => <div key={i} className="sk" style={{ height: 18, marginBottom: 12 }} />)
          ) : stats!.topSkills.length === 0 ? (
            <div style={{ fontSize: 13, color: "var(--color-text-tertiary)", padding: "20px 0" }}>No skill data yet</div>
          ) : (
            stats!.topSkills.slice(0, 8).map(s => (
              <div key={s.skill} className="skill-bar">
                <div style={{ fontSize: 12, color: "var(--color-text-secondary)", width: 88, flexShrink: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.skill}</div>
                <div className="skill-track">
                  <div className="skill-fill" style={{ width: `${(s.count / stats!.topSkills[0].count) * 100}%` }} />
                </div>
                <div style={{ fontSize: 11, fontFamily: "var(--font-mono)", color: "var(--color-text-tertiary)", width: 24, textAlign: "right" }}>{s.count}</div>
              </div>
            ))
          )}
        </div>

        <div className="panel">
          <div className="panel-title">
            Recently registered
            <span className="panel-link" onClick={() => router.push("/admin/students")}>View all →</span>
          </div>
          {loading ? (
            [...Array(5)].map((_, i) => <div key={i} className="sk" style={{ height: 44, marginBottom: 10 }} />)
          ) : stats!.recentStudents.length === 0 ? (
            <div style={{ fontSize: 13, color: "var(--color-text-tertiary)", padding: "20px 0" }}>No students yet</div>
          ) : (
            stats!.recentStudents.map(s => {
              const initials = s.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();
              const colors = ["#378ADD", "#639922", "#7F77DD", "#D85A30", "#0F6E56", "#854F0B"];
              const color = colors[s.name.charCodeAt(0) % colors.length];
              const when = (() => {
                const diff = (Date.now() - new Date(s.createdAt).getTime()) / 1000;
                if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
                if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
                return `${Math.floor(diff / 86400)}d ago`;
              })();
              return (
                <div key={s.email} className="recent-row">
                  <div className="av" style={{ background: color }}>{initials}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: "var(--color-text-primary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.name}</div>
                    <div style={{ fontSize: 11, color: "var(--color-text-tertiary)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.email}</div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4, flexShrink: 0 }}>
                    <span className={`badge ${s.onboardingDone ? "badge-green" : "badge-warn"}`}>
                      {s.onboardingDone ? "Complete" : "Pending"}
                    </span>
                    <span style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>{when}</span>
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
