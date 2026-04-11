"use client";

import { useState, useEffect, useRef } from "react";

const NAV_LINKS = [
  { id: "about", label: "About" },
  { id: "vision", label: "Vision & Mission" },
  { id: "faculty", label: "Faculty" },
  { id: "placements", label: "Placements" },
  { id: "seminars", label: "Seminars" },
  { id: "hackathons", label: "Hackathons" },
];

const STATS = [
  { label: "Students", value: 450, suffix: "+", icon: "◈", color: "#2563eb" },
  { label: "Events", value: 128, suffix: "+", icon: "◉", color: "#0891b2" },
  { label: "Certifications", value: 64, suffix: "+", icon: "◆", color: "#d97706" },
  { label: "Achievements", value: 32, suffix: "+", icon: "◎", color: "#059669" },
];

const FACULTY = [
  { name: "Dr. Meera Shah", role: "Head of Department", area: "AI & Machine Learning", exp: "18 yrs", init: "MS", hue: "#2563eb" },
  { name: "Prof. Rajesh Kumar", role: "Professor", area: "Cloud Computing", exp: "14 yrs", init: "RK", hue: "#0891b2" },
  { name: "Prof. Anita Desai", role: "Asst. Professor", area: "Data Science", exp: "9 yrs", init: "AD", hue: "#d97706" },
  { name: "Dr. Vikram Nair", role: "Professor", area: "Cybersecurity", exp: "16 yrs", init: "VN", hue: "#059669" },
];

const PLACEMENTS = [
  { batch: "2024", placed: 95, avg: "6.5 LPA", top: "18 LPA", cos: ["Google", "Microsoft", "Amazon"] },
  { batch: "2023", placed: 92, avg: "5.8 LPA", top: "16 LPA", cos: ["TCS", "Wipro", "Infosys"] },
  { batch: "2022", placed: 89, avg: "5.2 LPA", top: "14 LPA", cos: ["Accenture", "HCL", "Cognizant"] },
];

const SEMINARS = [
  { title: "Cloud Computing with AWS", date: "Mar 15, 2025", speaker: "Arjun Mehta", tag: "Cloud", tc: "#0891b2" },
  { title: "Intro to Machine Learning", date: "Feb 20, 2025", speaker: "Dr. Priya Singh", tag: "AI/ML", tc: "#2563eb" },
  { title: "Cybersecurity Essentials", date: "Jan 10, 2025", speaker: "Ravi Sharma", tag: "Security", tc: "#dc2626" },
  { title: "Full Stack Development", date: "Dec 5, 2024", speaker: "Neha Gupta", tag: "Dev", tc: "#059669" },
];

const HACKATHONS = [
  { title: "HackIT 2025", date: "Apr 1–2, 2025", prize: "₹50,000", n: 120, status: "Upcoming", sc: "#059669", winners: ["Anurag S.", "Priya M.", "Rohit K."] },
  { title: "Code Sprint '24", date: "Nov 15, 2024", prize: "₹30,000", n: 98, status: "Completed", sc: "#2563eb", winners: ["Aryan P.", "Sneha L.", "Dev R."] },
  { title: "AI Innovation Challenge", date: "Sep 20, 2024", prize: "₹25,000", n: 85, status: "Completed", sc: "#2563eb", winners: ["Kavya T.", "Rohan S.", "Aisha M."] },
];

// Hook: count-up on scroll
function useCountUp(target: number) {
  const [v, setV] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const done = useRef(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !done.current) {
        done.current = true;
        let cur = 0;
        const step = Math.ceil(target / 60);
        const t = setInterval(() => {
          cur = Math.min(cur + step, target);
          setV(cur);
          if (cur >= target) clearInterval(t);
        }, 16);
      }
    }, { threshold: 0.5 });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [target]);
  return { v, ref };
}

// Hook: fade-up on scroll
function useFadeUp(delay = 0) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.opacity = "0";
    el.style.transform = "translateY(32px)";
    el.style.transition = `opacity 0.6s ease ${delay}ms, transform 0.6s ease ${delay}ms`;
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        el.style.opacity = "1";
        el.style.transform = "translateY(0)";
        obs.disconnect();
      }
    }, { threshold: 0.1 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [delay]);
  return ref;
}

function FadeUp({ children, delay = 0, className = "", style = {} }: {
  children: React.ReactNode; delay?: number; className?: string; style?: React.CSSProperties;
}) {
  const ref = useFadeUp(delay);
  return <div ref={ref} className={className} style={style}>{children}</div>;
}

function StatCard({ s, delay }: { s: typeof STATS[0]; delay: number }) {
  const { v, ref } = useCountUp(s.value);
  const fadeRef = useFadeUp(delay);
  return (
    <div ref={fadeRef} style={{ background: "#fff", borderRadius: 18, padding: "28px 24px", border: "1px solid rgba(226,232,240,0.8)", position: "relative", overflow: "hidden", transition: "transform .25s, box-shadow .25s, border-color .25s", cursor: "default" }}
      onMouseEnter={e => { const d = e.currentTarget as HTMLDivElement; d.style.transform = "translateY(-4px)"; d.style.boxShadow = `0 16px 40px ${s.color}1a`; d.style.borderColor = `${s.color}33`; }}
      onMouseLeave={e => { const d = e.currentTarget as HTMLDivElement; d.style.transform = ""; d.style.boxShadow = ""; d.style.borderColor = ""; }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${s.color}, ${s.color}88)`, borderRadius: "18px 18px 0 0" }} />
      <div style={{ position: "absolute", bottom: -20, right: -10, fontSize: 80, opacity: 0.04, fontFamily: "monospace", lineHeight: 1, userSelect: "none", color: s.color }}>{s.icon}</div>
      <div style={{ fontSize: 22, color: s.color, marginBottom: 14, fontFamily: "monospace" }}>{s.icon}</div>
      <span ref={ref} style={{ fontSize: 42, fontWeight: 800, color: "#0f172a", letterSpacing: "-2px", fontFamily: "'Sora', sans-serif", lineHeight: 1 }}>{v}{s.suffix}</span>
      <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 700, marginTop: 8, textTransform: "uppercase" as const, letterSpacing: "1.5px" }}>{s.label}</div>
    </div>
  );
}

export default function StudentDashboard() {
  const [active, setActive] = useState("about");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); }),
      { threshold: 0.2, rootMargin: "-60px 0px 0px 0px" }
    );
    NAV_LINKS.forEach(l => { const el = document.getElementById(l.id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800;900&family=DM+Mono:wght@400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; }
        body {
          font-family: 'Sora', sans-serif;
          background: #eef2ff;
          color: #0f172a;
          -webkit-font-smoothing: antialiased;
        }

        /* === PAGE BG: soft blue-indigo mesh === */
        .page-bg {
          min-height: 100vh;
          background:
            radial-gradient(ellipse 80% 50% at 20% 10%, #c7d7fe55 0%, transparent 60%),
            radial-gradient(ellipse 60% 40% at 80% 80%, #bae6fd44 0%, transparent 60%),
            radial-gradient(ellipse 50% 60% at 50% 50%, #e0e7ff33 0%, transparent 70%),
            linear-gradient(160deg, #eef2ff 0%, #f0f9ff 40%, #ecfdf5 80%, #fef3c7 100%);
          background-attachment: fixed;
        }

        /* === SECTION BG STRIPES === */
        .bg-white-section { background: rgba(255,255,255,0.6); backdrop-filter: blur(2px); }
        .bg-blue-section { background: linear-gradient(135deg, rgba(239,246,255,0.8) 0%, rgba(224,242,254,0.8) 100%); }
        .bg-indigo-section { background: linear-gradient(135deg, rgba(238,242,255,0.9) 0%, rgba(237,233,254,0.6) 100%); }
        .bg-green-section { background: linear-gradient(135deg, rgba(240,253,244,0.85) 0%, rgba(209,250,229,0.5) 100%); }
        .bg-amber-section { background: linear-gradient(135deg, rgba(255,251,235,0.9) 0%, rgba(254,243,199,0.5) 100%); }

        /* === NAVBAR === */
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

        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(32px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes floatY { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        @keyframes blobMove {
          0%,100% { transform: translate(0,0) scale(1); }
          33% { transform: translate(30px,-20px) scale(1.05); }
          66% { transform: translate(-20px,15px) scale(0.97); }
        }

        .wrap { max-width: 1280px; margin: 0 auto; padding: 0 32px; }

        /* === HERO === */
        .hero {
          margin: 24px 0; border-radius: 28px; overflow: hidden;
          position: relative; padding: 64px 72px;
          min-height: 300px; display: flex; align-items: center; justify-content: space-between; gap: 40px;
          background: #0c1225;
          animation: fadeUp 0.7s ease 0.1s both;
        }
        .hero-blob1 {
          position: absolute; width: 500px; height: 500px; border-radius: 50%;
          background: radial-gradient(circle, #2563eb28 0%, transparent 70%);
          top: -180px; right: 80px; animation: blobMove 12s ease-in-out infinite;
        }
        .hero-blob2 {
          position: absolute; width: 350px; height: 350px; border-radius: 50%;
          background: radial-gradient(circle, #0891b220 0%, transparent 70%);
          bottom: -100px; left: 280px; animation: blobMove 15s ease-in-out infinite reverse;
        }
        .hero-blob3 {
          position: absolute; width: 200px; height: 200px; border-radius: 50%;
          background: radial-gradient(circle, #059669 18 0%, transparent 70%);
          top: 20px; left: 60%; animation: blobMove 10s ease-in-out infinite 2s;
        }
        .hero-dots {
          position: absolute; inset: 0;
          background-image: radial-gradient(circle, rgba(255,255,255,0.06) 1px, transparent 1px);
          background-size: 28px 28px;
        }
        .hero-content { position: relative; flex: 1; }
        .hero-eyebrow {
          display: inline-flex; align-items: center; gap: 8px;
          font-size: 10px; font-weight: 700; letter-spacing: 2.5px; text-transform: uppercase;
          color: #60a5fa; margin-bottom: 20px; font-family: 'DM Mono', monospace;
          animation: fadeUp 0.6s ease 0.3s both;
        }
        .hero-eyebrow::before { content: ''; width: 20px; height: 1px; background: #60a5fa; display: block; }
        .hero-title {
          font-size: 54px; font-weight: 900; color: #fff; line-height: 1.0;
          letter-spacing: -3px; margin-bottom: 16px;
          animation: fadeUp 0.6s ease 0.4s both;
        }
        .hero-title span {
          background: linear-gradient(135deg, #60a5fa, #38bdf8, #34d399);
          background-size: 200% auto;
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 4s linear infinite;
        }
        .hero-sub {
          font-size: 15px; color: #94a3b8; line-height: 1.65; max-width: 400px;
          margin-bottom: 28px; animation: fadeUp 0.6s ease 0.5s both;
        }
        .hero-pills { display: flex; gap: 8px; flex-wrap: wrap; animation: fadeUp 0.6s ease 0.6s both; }
        .pill { display: flex; align-items: center; gap: 5px; padding: 7px 14px; border-radius: 100px; font-size: 11px; font-weight: 600; letter-spacing: 0.2px; border: 1px solid; transition: transform .2s; }
        .pill:hover { transform: scale(1.04); }
        .pill-blue { background: rgba(37,99,235,0.15); color: #93c5fd; border-color: rgba(37,99,235,0.3); }
        .pill-cyan { background: rgba(8,145,178,0.15); color: #67e8f9; border-color: rgba(8,145,178,0.3); }
        .pill-green { background: rgba(5,150,105,0.15); color: #6ee7b7; border-color: rgba(5,150,105,0.3); }

        .hero-visual { position: relative; flex-shrink: 0; animation: fadeUp 0.6s ease 0.4s both; }
        .hero-orb {
          width: 160px; height: 160px; border-radius: 50%;
          border: 1px solid rgba(255,255,255,0.07);
          display: grid; place-items: center; position: relative;
          animation: spin 16s linear infinite;
        }
        .hero-orb::before { content: ''; position: absolute; inset: -20px; border-radius: 50%; border: 1px dashed rgba(96,165,250,0.15); }
        .hero-orb::after { content: ''; position: absolute; inset: -40px; border-radius: 50%; border: 1px dashed rgba(96,165,250,0.08); }
        .hero-orb-inner { font-size: 56px; animation: spin 16s linear infinite reverse; }

        /* === STATS === */
        .stats-wrap { padding: 32px 0; }
        .stats-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 16px; }

        /* === SECTIONS === */
        .section { padding: 72px 0; scroll-margin-top: 80px; }
        .section-inner { border-top: 1px solid rgba(226,232,240,0.6); padding-top: 72px; }

        .sec-label {
          font-size: 10px; font-weight: 700; letter-spacing: 3px; text-transform: uppercase;
          color: #2563eb; margin-bottom: 6px; font-family: 'DM Mono', monospace;
          display: flex; align-items: center; gap: 8px;
        }
        .sec-label::after { content: ''; flex: 1; height: 1px; background: #dbeafe; max-width: 60px; }
        .sec-title { font-size: 34px; font-weight: 800; letter-spacing: -1.2px; margin-bottom: 4px; }
        .sec-sub { font-size: 14px; color: #64748b; }
        .sec-head { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 40px; }
        .view-all {
          font-size: 12px; font-weight: 600; color: #2563eb; padding: 8px 18px; border-radius: 10px;
          border: 1px solid #bfdbfe; background: rgba(239,246,255,0.8); cursor: pointer; transition: all .2s;
        }
        .view-all:hover { background: #2563eb; color: #fff; border-color: #2563eb; transform: translateY(-1px); }

        /* === ABOUT === */
        .about-wrap { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .about-main {
          background: rgba(255,255,255,0.85); backdrop-filter: blur(8px);
          border-radius: 22px; padding: 40px; border: 1px solid rgba(255,255,255,0.9);
          box-shadow: 0 4px 24px rgba(37,99,235,0.06);
        }
        .about-main h3 { font-size: 22px; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 14px; }
        .about-main p { font-size: 14px; color: #475569; line-height: 1.85; }
        .mini-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 28px; }
        .ms {
          background: linear-gradient(135deg, #eff6ff, #e0f2fe);
          border-radius: 14px; padding: 16px; border: 1px solid rgba(147,197,253,0.4);
          transition: transform .2s;
        }
        .ms:hover { transform: translateY(-2px); }
        .ms-val { font-size: 24px; font-weight: 800; color: #1d4ed8; letter-spacing: -1px; font-family: 'DM Mono', monospace; }
        .ms-lbl { font-size: 10px; color: #60a5fa; font-weight: 700; margin-top: 2px; text-transform: uppercase; letter-spacing: 0.5px; }
        .about-side { display: flex; flex-direction: column; gap: 14px; }
        .asc {
          background: rgba(255,255,255,0.85); backdrop-filter: blur(8px);
          border-radius: 18px; padding: 22px; border: 1px solid rgba(255,255,255,0.9);
          display: flex; align-items: flex-start; gap: 14px; flex: 1;
          box-shadow: 0 2px 12px rgba(0,0,0,0.04); transition: all .25s;
        }
        .asc:hover { transform: translateX(4px); box-shadow: 0 6px 24px rgba(37,99,235,0.08); }
        .asc-icon { width: 42px; height: 42px; border-radius: 12px; display: grid; place-items: center; font-size: 18px; flex-shrink: 0; }
        .asc-t { font-size: 14px; font-weight: 700; margin-bottom: 4px; }
        .asc-d { font-size: 13px; color: #64748b; line-height: 1.55; }

        /* === VISION === */
        .vm-wrap { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .vm-card {
          background: rgba(255,255,255,0.85); backdrop-filter: blur(8px);
          border-radius: 22px; padding: 38px; border: 1px solid rgba(255,255,255,0.9);
          position: relative; overflow: hidden;
          box-shadow: 0 4px 24px rgba(37,99,235,0.05);
          transition: transform .3s, box-shadow .3s;
        }
        .vm-card:hover { transform: translateY(-4px); box-shadow: 0 16px 48px rgba(37,99,235,0.1); }
        .vm-top-bar { position: absolute; top: 0; left: 0; right: 0; height: 3px; }
        .vm-icon { font-size: 30px; margin-bottom: 16px; animation: floatY 4s ease-in-out infinite; display: inline-block; }
        .vm-title { font-size: 22px; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 14px; }
        .vm-text { font-size: 14px; color: #475569; line-height: 1.85; }
        .vm-list { list-style: none; display: flex; flex-direction: column; gap: 10px; }
        .vm-list li { display: flex; align-items: flex-start; gap: 10px; font-size: 14px; color: #475569; line-height: 1.6; }
        .vm-list li::before { content: '→'; color: #2563eb; font-weight: 700; flex-shrink: 0; font-family: 'DM Mono', monospace; }

        /* === FACULTY === */
        .fac-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 16px; }
        .fac-card {
          background: rgba(255,255,255,0.9); border-radius: 22px; overflow: hidden;
          border: 1px solid rgba(255,255,255,0.95); transition: all .3s; cursor: pointer;
          box-shadow: 0 2px 12px rgba(0,0,0,0.04);
        }
        .fac-card:hover { transform: translateY(-6px); box-shadow: 0 20px 48px rgba(0,0,0,0.1); }
        .fac-top { height: 100px; display: flex; align-items: flex-end; padding: 0 0 0 20px; position: relative; overflow: hidden; }
        .fac-bg-n { position: absolute; right: -8px; top: -8px; font-size: 80px; font-weight: 900; font-family: 'DM Mono', monospace; opacity: 0.07; color: #fff; line-height: 1; user-select: none; }
        .fac-av { width: 52px; height: 52px; border-radius: 50%; display: grid; place-items: center; font-size: 16px; font-weight: 700; color: #fff; font-family: 'DM Mono', monospace; border: 3px solid rgba(255,255,255,0.6); margin-bottom: -20px; position: relative; z-index: 1; box-shadow: 0 6px 16px rgba(0,0,0,0.2); }
        .fac-body { padding: 28px 20px 22px; }
        .fac-name { font-size: 14px; font-weight: 700; margin-bottom: 2px; }
        .fac-role { font-size: 11px; color: #94a3b8; margin-bottom: 10px; }
        .fac-tag { font-size: 10px; font-weight: 700; padding: 4px 10px; border-radius: 6px; text-transform: uppercase; letter-spacing: 0.5px; display: inline-block; }
        .fac-exp { font-size: 11px; color: #64748b; margin-top: 8px; }

        /* === PLACEMENTS === */
        .place-list { display: flex; flex-direction: column; gap: 14px; }
        .place-row {
          background: rgba(255,255,255,0.88); backdrop-filter: blur(8px);
          border-radius: 20px; padding: 28px 32px; border: 1px solid rgba(255,255,255,0.95);
          display: grid; grid-template-columns: 88px 1fr auto; gap: 28px; align-items: center;
          transition: all .25s; position: relative;
          box-shadow: 0 2px 12px rgba(0,0,0,0.04);
        }
        .place-row:hover { border-color: #bfdbfe; box-shadow: 0 8px 32px rgba(37,99,235,0.1); transform: translateX(4px); }
        .place-yr { font-size: 32px; font-weight: 900; color: #0f172a; letter-spacing: -1px; font-family: 'DM Mono', monospace; line-height: 1; }
        .place-yr-lbl { font-size: 10px; color: #94a3b8; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; }
        .place-divider { position: absolute; left: 144px; top: 20%; bottom: 20%; width: 1px; background: #e2e8f0; }
        .place-info h3 { font-size: 15px; font-weight: 700; margin-bottom: 10px; }
        .chips { display: flex; gap: 6px; flex-wrap: wrap; }
        .chip { font-size: 11px; font-weight: 600; padding: 4px 10px; border-radius: 6px; background: rgba(239,246,255,0.8); border: 1px solid #dbeafe; color: #1d4ed8; }
        .place-right { text-align: right; flex-shrink: 0; }
        .place-pct { font-size: 38px; font-weight: 900; letter-spacing: -2px; font-family: 'DM Mono', monospace; line-height: 1; }
        .place-pct-l { font-size: 10px; color: #94a3b8; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin-top: 2px; }
        .place-pkg { font-size: 12px; color: #64748b; margin-top: 6px; }

        /* === SEMINARS === */
        .sem-grid { display: grid; grid-template-columns: repeat(2,1fr); gap: 16px; }
        .sem-card {
          background: rgba(255,255,255,0.88); backdrop-filter: blur(8px);
          border-radius: 22px; padding: 28px; border: 1px solid rgba(255,255,255,0.95);
          transition: all .25s; display: flex; flex-direction: column; gap: 14px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.04);
        }
        .sem-card:hover { transform: translateY(-3px); box-shadow: 0 12px 36px rgba(37,99,235,0.1); border-color: #bfdbfe; }
        .sem-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
        .sem-tag { font-size: 9px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; padding: 4px 10px; border-radius: 6px; flex-shrink: 0; }
        .sem-title { font-size: 16px; font-weight: 700; letter-spacing: -0.3px; line-height: 1.3; }
        .sem-bottom { display: flex; align-items: center; justify-content: space-between; padding-top: 14px; border-top: 1px solid rgba(226,232,240,0.5); }
        .sem-meta { font-size: 12px; color: #94a3b8; }
        .sem-meta b { color: #475569; font-weight: 600; }
        .sem-btn { font-size: 11px; font-weight: 700; color: #1d4ed8; background: rgba(239,246,255,0.8); border: 1px solid #bfdbfe; padding: 7px 16px; border-radius: 8px; cursor: pointer; transition: all .15s; }
        .sem-btn:hover { background: #2563eb; color: #fff; border-color: #2563eb; }

        /* === HACKATHONS === */
        .hack-list { display: flex; flex-direction: column; gap: 14px; }
        .hack-card {
          background: rgba(255,255,255,0.88); backdrop-filter: blur(8px);
          border-radius: 22px; padding: 32px; border: 1px solid rgba(255,255,255,0.95);
          transition: all .25s; display: grid; grid-template-columns: 1fr auto; gap: 32px; align-items: center;
          box-shadow: 0 2px 12px rgba(0,0,0,0.04);
        }
        .hack-card:hover { border-color: #fde68a; box-shadow: 0 12px 40px rgba(217,119,6,0.1); transform: translateY(-2px); }
        .hack-status { font-size: 9px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; padding: 4px 10px; border-radius: 6px; display: inline-block; margin-bottom: 10px; }
        .hack-title { font-size: 22px; font-weight: 900; letter-spacing: -0.8px; margin-bottom: 4px; }
        .hack-date { font-size: 12px; color: #94a3b8; margin-bottom: 16px; }
        .winners { display: flex; gap: 8px; flex-wrap: wrap; }
        .wpill { font-size: 11px; font-weight: 700; padding: 6px 14px; border-radius: 100px; background: #fffbeb; color: #92400e; border: 1px solid #fde68a; transition: transform .15s; }
        .wpill:hover { transform: scale(1.05); }
        .hack-right { display: flex; flex-direction: column; align-items: flex-end; gap: 16px; }
        .prize-v { font-size: 30px; font-weight: 900; color: #d97706; letter-spacing: -1px; font-family: 'DM Mono', monospace; line-height: 1; }
        .prize-l { font-size: 10px; color: #94a3b8; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
        .part-v { font-size: 18px; font-weight: 800; font-family: 'DM Mono', monospace; color: #0f172a; line-height: 1; }
        .part-l { font-size: 10px; color: #94a3b8; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }

        /* === FOOTER === */
        .footer {
          background: #0c1225; color: #fff;
          padding: 52px 32px; margin-top: 80px;
          display: flex; align-items: center; justify-content: space-between;
        }
        .footer-brand { display: flex; align-items: center; gap: 12px; }
        .footer-mark { width: 36px; height: 36px; border-radius: 9px; background: rgba(255,255,255,0.08); display: grid; place-items: center; font-size: 13px; font-weight: 700; font-family: 'DM Mono', monospace; border: 1px solid rgba(255,255,255,0.1); }
        .footer-name { font-size: 15px; font-weight: 700; }
        .footer-sub { font-size: 11px; color: #475569; }
        .footer-copy { font-size: 12px; color: #334155; }

        @media (max-width: 900px) {
          .nav-links { display: none; }
          .stats-grid, .fac-grid { grid-template-columns: repeat(2,1fr); }
          .about-wrap, .vm-wrap, .sem-grid { grid-template-columns: 1fr; }
          .hero { padding: 40px; }
          .hero-title { font-size: 36px; }
          .hero-visual { display: none; }
          .place-row { grid-template-columns: 1fr; }
          .hack-card { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="page-bg">
        {/* NAVBAR */}
        <nav className={`navbar${scrolled ? " scrolled" : ""}`}>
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
                <button key={l.id} className={`nav-link${active === l.id ? " active" : ""}`}
                  style={{ animationDelay: `${i * 60}ms` }}
                  onClick={() => scrollTo(l.id)}>
                  {l.label}
                </button>
              ))}
            </div>
            <div className="nav-user">
              <div>
                <div className="nav-user-name">Anurag S.</div>
                <div className="nav-user-batch">IT — 2022 Batch</div>
              </div>
              <div className="nav-avatar">AS</div>
            </div>
          </div>
        </nav>

        <div className="wrap">
          {/* HERO */}
          <div className="hero">
            <div className="hero-blob1" />
            <div className="hero-blob2" />
            <div className="hero-blob3" />
            <div className="hero-dots" />
            <div className="hero-content">
              <div className="hero-eyebrow">Department of Information Technology</div>
              <div className="hero-title">Welcome back,<br /><span>Anurag.</span></div>
              <div className="hero-sub">Stay updated with everything happening in your department — events, faculty, placements, and more.</div>
              <div className="hero-pills">
                <span className="pill pill-blue">◈ Active Student</span>
                <span className="pill pill-cyan">◉ IT — 2022</span>
                <span className="pill pill-green">◆ Profile Complete</span>
              </div>
            </div>
            <div className="hero-visual">
              <div className="hero-orb"><span className="hero-orb-inner">🏛️</span></div>
            </div>
          </div>

          {/* STATS */}
          <div className="stats-wrap">
            <div className="stats-grid">
              {STATS.map((s, i) => <StatCard key={s.label} s={s} delay={i * 100} />)}
            </div>
          </div>

          {/* ABOUT */}
          <section className="section" id="about">
            <div className="section-inner">
              <FadeUp>
                <div className="sec-head">
                  <div>
                    <div className="sec-label">Overview</div>
                    <div className="sec-title">About Department</div>
                    <div className="sec-sub">Shaping the next generation of technology leaders</div>
                  </div>
                </div>
              </FadeUp>
              <div className="about-wrap">
                <FadeUp delay={100}>
                  <div className="about-main">
                    <h3>Department of Information Technology</h3>
                    <p>Established in 2005, the Department of IT has been at the forefront of technology education. With state-of-the-art labs, industry partnerships, and a vibrant student community, we prepare students for tomorrow's digital challenges. Our curriculum blends theory with hands-on practice, guided by faculty who are active contributors to research and industry.</p>
                    <div className="mini-stats">
                      <div className="ms"><div className="ms-val">20+</div><div className="ms-lbl">Faculty</div></div>
                      <div className="ms"><div className="ms-val">5</div><div className="ms-lbl">Research Labs</div></div>
                      <div className="ms"><div className="ms-val">2005</div><div className="ms-lbl">Founded</div></div>
                      <div className="ms"><div className="ms-val">A+</div><div className="ms-lbl">NAAC Grade</div></div>
                    </div>
                  </div>
                </FadeUp>
                <div className="about-side">
                  {[
                    { icon: "🔬", bg: "#eff6ff", title: "Research-driven Learning", desc: "Active research labs in AI, cloud systems, and cybersecurity with faculty publishing in top-tier journals." },
                    { icon: "🤝", bg: "#f0fdf4", title: "Industry Partnerships", desc: "Collaborations with Google, Microsoft, TCS and 40+ companies for internships and placements." },
                    { icon: "🏆", bg: "#fffbeb", title: "Award-winning Students", desc: "Our students have won national-level hackathons and contributed to open-source projects worldwide." },
                  ].map((a, i) => (
                    <FadeUp key={a.title} delay={200 + i * 80}>
                      <div className="asc">
                        <div className="asc-icon" style={{ background: a.bg }}>{a.icon}</div>
                        <div><div className="asc-t">{a.title}</div><div className="asc-d">{a.desc}</div></div>
                      </div>
                    </FadeUp>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* VISION — coloured bg stripe */}
        <div style={{ background: "linear-gradient(135deg, rgba(238,242,255,0.9) 0%, rgba(237,233,254,0.7) 100%)", marginTop: -1 }}>
          <div className="wrap">
            <section className="section" id="vision">
              <div className="section-inner" style={{ borderTopColor: "rgba(196,181,253,0.3)" }}>
                <FadeUp>
                  <div className="sec-head">
                    <div>
                      <div className="sec-label">Purpose</div>
                      <div className="sec-title">Vision & Mission</div>
                      <div className="sec-sub">The principles that guide everything we do</div>
                    </div>
                  </div>
                </FadeUp>
                <div className="vm-wrap">
                  <FadeUp delay={100}>
                    <div className="vm-card">
                      <div className="vm-top-bar" style={{ background: "linear-gradient(90deg,#2563eb,#0891b2)" }} />
                      <div className="vm-icon">🎯</div>
                      <div className="vm-title">Vision</div>
                      <div className="vm-text">To be a center of excellence in Information Technology education, fostering innovation and producing globally competent professionals who drive digital transformation across industries.</div>
                    </div>
                  </FadeUp>
                  <FadeUp delay={200}>
                    <div className="vm-card">
                      <div className="vm-top-bar" style={{ background: "linear-gradient(90deg,#7c3aed,#059669)" }} />
                      <div className="vm-icon">🚀</div>
                      <div className="vm-title">Mission</div>
                      <ul className="vm-list">
                        <li>Provide quality education aligned with global industry standards</li>
                        <li>Encourage research, innovation, and entrepreneurial thinking</li>
                        <li>Develop ethical, socially responsible IT professionals</li>
                        <li>Build strong industry-academia partnerships for real-world exposure</li>
                        <li>Foster a culture of continuous learning and collaboration</li>
                      </ul>
                    </div>
                  </FadeUp>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* FACULTY */}
        <div className="wrap">
          <section className="section" id="faculty">
            <div className="section-inner">
              <FadeUp>
                <div className="sec-head">
                  <div>
                    <div className="sec-label">Meet the Team</div>
                    <div className="sec-title">Our Faculty</div>
                    <div className="sec-sub">Experienced educators and active researchers</div>
                  </div>
                  <button className="view-all">View all →</button>
                </div>
              </FadeUp>
              <div className="fac-grid">
                {FACULTY.map((f, i) => (
                  <FadeUp key={f.name} delay={i * 80}>
                    <div className="fac-card">
                      <div className="fac-top" style={{ background: `linear-gradient(135deg,${f.hue}dd,${f.hue}88)` }}>
                        <div className="fac-bg-n">{String(i + 1).padStart(2, "0")}</div>
                        <div className="fac-av" style={{ background: f.hue }}>{f.init}</div>
                      </div>
                      <div className="fac-body">
                        <div className="fac-name">{f.name}</div>
                        <div className="fac-role">{f.role}</div>
                        <div className="fac-tag" style={{ background: `${f.hue}12`, color: f.hue }}>{f.area}</div>
                        <div className="fac-exp">Experience: {f.exp}</div>
                      </div>
                    </div>
                  </FadeUp>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* PLACEMENTS — coloured bg */}
        <div style={{ background: "linear-gradient(135deg, rgba(240,253,244,0.9) 0%, rgba(209,250,229,0.6) 100%)" }}>
          <div className="wrap">
            <section className="section" id="placements">
              <div className="section-inner" style={{ borderTopColor: "rgba(167,243,208,0.4)" }}>
                <FadeUp>
                  <div className="sec-head">
                    <div>
                      <div className="sec-label" style={{ color: "#059669" }}>Career</div>
                      <div className="sec-title">Placement Records</div>
                      <div className="sec-sub">Consistently strong placement performance year over year</div>
                    </div>
                  </div>
                </FadeUp>
                <div className="place-list">
                  {PLACEMENTS.map((p, i) => (
                    <FadeUp key={p.batch} delay={i * 100}>
                      <div className="place-row">
                        <div className="place-divider" />
                        <div>
                          <div className="place-yr">{p.batch}</div>
                          <div className="place-yr-lbl">Batch</div>
                        </div>
                        <div className="place-info">
                          <h3>{p.batch} Graduating Batch</h3>
                          <div className="chips">
                            <span className="chip">Avg: {p.avg}</span>
                            <span className="chip">Top: {p.top}</span>
                            {p.cos.map(c => <span key={c} className="chip">{c}</span>)}
                          </div>
                        </div>
                        <div className="place-right">
                          <div className="place-pct" style={{ color: i === 0 ? "#059669" : i === 1 ? "#2563eb" : "#64748b" }}>{p.placed}%</div>
                          <div className="place-pct-l">Placed</div>
                          <div className="place-pkg">Avg: {p.avg}</div>
                        </div>
                      </div>
                    </FadeUp>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* SEMINARS */}
        <div className="wrap">
          <section className="section" id="seminars">
            <div className="section-inner">
              <FadeUp>
                <div className="sec-head">
                  <div>
                    <div className="sec-label">Learning</div>
                    <div className="sec-title">Seminars & Webinars</div>
                    <div className="sec-sub">Knowledge sessions from industry experts and researchers</div>
                  </div>
                  <button className="view-all">View all →</button>
                </div>
              </FadeUp>
              <div className="sem-grid">
                {SEMINARS.map((s, i) => (
                  <FadeUp key={s.title} delay={i * 80}>
                    <div className="sem-card">
                      <div className="sem-top">
                        <div className="sem-title">{s.title}</div>
                        <span className="sem-tag" style={{ background: `${s.tc}12`, color: s.tc, border: `1px solid ${s.tc}22` }}>{s.tag}</span>
                      </div>
                      <div className="sem-bottom">
                        <div className="sem-meta">📅 {s.date} · 👤 <b>{s.speaker}</b></div>
                        <button className="sem-btn">View Details</button>
                      </div>
                    </div>
                  </FadeUp>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* HACKATHONS — amber bg */}
        <div style={{ background: "linear-gradient(135deg, rgba(255,251,235,0.9) 0%, rgba(254,243,199,0.6) 100%)" }}>
          <div className="wrap">
            <section className="section" id="hackathons">
              <div className="section-inner" style={{ borderTopColor: "rgba(253,230,138,0.5)" }}>
                <FadeUp>
                  <div className="sec-head">
                    <div>
                      <div className="sec-label" style={{ color: "#d97706" }}>Compete</div>
                      <div className="sec-title">Hackathons</div>
                      <div className="sec-sub">Build, compete, and win with fellow students</div>
                    </div>
                    <button className="view-all" style={{ borderColor: "#fde68a", background: "rgba(255,251,235,0.8)", color: "#d97706" }}>View all →</button>
                  </div>
                </FadeUp>
                <div className="hack-list">
                  {HACKATHONS.map((h, i) => (
                    <FadeUp key={h.title} delay={i * 100}>
                      <div className="hack-card">
                        <div>
                          <div className="hack-status" style={{ background: `${h.sc}12`, color: h.sc, border: `1px solid ${h.sc}22` }}>{h.status}</div>
                          <div className="hack-title">{h.title}</div>
                          <div className="hack-date">📅 {h.date} · 👥 {h.n} participants</div>
                          <div className="winners">
                            {h.winners.map(w => <span key={w} className="wpill">🏆 {w}</span>)}
                          </div>
                        </div>
                        <div className="hack-right">
                          <div><div className="prize-v">{h.prize}</div><div className="prize-l">Prize Pool</div></div>
                          <div><div className="part-v">{h.n}</div><div className="part-l">Participants</div></div>
                        </div>
                      </div>
                    </FadeUp>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </div>

        <footer className="footer">
          <div className="footer-brand">
            <div className="footer-mark">SH</div>
            <div>
              <div className="footer-name">StudentHub</div>
              <div className="footer-sub">Department of Information Technology</div>
            </div>
          </div>
          <div className="footer-copy">© 2025 All rights reserved.</div>
        </footer>
      </div>
    </>
  );
}