"use client";
import { useCountUp, useFadeUp } from "../../hooks/use-animations";
import { STATS } from "../../data/dashboard";

type StatItem = typeof STATS[0];

function StatCard({ s, delay }: { s: StatItem; delay: number }) {
  const { v, ref } = useCountUp(s.value);
  const fadeRef = useFadeUp(delay);
  return (
    <div
      ref={fadeRef}
      style={{ background: "#fff", borderRadius: 18, padding: "28px 24px", border: "1px solid rgba(226,232,240,0.8)", position: "relative", overflow: "hidden", transition: "transform .25s, box-shadow .25s, border-color .25s", cursor: "default" }}
      onMouseEnter={e => { const d = e.currentTarget as HTMLDivElement; d.style.transform = "translateY(-4px)"; d.style.boxShadow = `0 16px 40px ${s.color}1a`; d.style.borderColor = `${s.color}33`; }}
      onMouseLeave={e => { const d = e.currentTarget as HTMLDivElement; d.style.transform = ""; d.style.boxShadow = ""; d.style.borderColor = ""; }}
    >
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg,${s.color},${s.color}88)`, borderRadius: "18px 18px 0 0" }} />
      <div style={{ position: "absolute", bottom: -20, right: -10, fontSize: 80, opacity: 0.04, fontFamily: "monospace", lineHeight: 1, userSelect: "none", color: s.color }}>{s.icon}</div>
      <div style={{ fontSize: 22, color: s.color, marginBottom: 14, fontFamily: "monospace" }}>{s.icon}</div>
      <span ref={ref} style={{ fontSize: 42, fontWeight: 800, color: "#0f172a", letterSpacing: "-2px", fontFamily: "'Sora',sans-serif", lineHeight: 1 }}>{v}{s.suffix}</span>
      <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 700, marginTop: 8, textTransform: "uppercase", letterSpacing: "1.5px" }}>{s.label}</div>
    </div>
  );
}

export function StatsGrid() {
  return (
    <div style={{ padding: "32px 0" }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16 }}>
        {STATS.map((s, i) => <StatCard key={s.label} s={s} delay={i * 100} />)}
      </div>
    </div>
  );
}
