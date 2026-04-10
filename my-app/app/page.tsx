"use client";

import { useState, useEffect, useRef } from "react";

const stats = [
  { label: "Total Students", value: "450+", icon: "🎓", color: "#6366f1" },
  { label: "Events Attended", value: "128+", icon: "📅", color: "#06b6d4" },
  { label: "Certifications", value: "64+", icon: "🏅", color: "#f59e0b" },
  { label: "Achievements", value: "32+", icon: "🏆", color: "#10b981" },
];

const faculty = [
  { name: "Dr. Meera Shah", role: "HOD", subject: "AI & Machine Learning", initial: "MS", color: "#6366f1" },
  { name: "Prof. Rajesh Kumar", role: "Professor", subject: "Cloud Computing", initial: "RK", color: "#06b6d4" },
  { name: "Prof. Anita Desai", role: "Asst. Professor", subject: "Data Science", initial: "AD", color: "#f59e0b" },
  { name: "Dr. Vikram Nair", role: "Professor", subject: "Cybersecurity", initial: "VN", color: "#10b981" },
];

const placements = [
  { batch: "2024 Batch", placed: "95%", avgPkg: "6.5 LPA", topPkg: "18 LPA", companies: ["Google", "Microsoft", "Infosys"] },
  { batch: "2023 Batch", placed: "92%", avgPkg: "5.8 LPA", topPkg: "16 LPA", companies: ["Amazon", "TCS", "Wipro"] },
  { batch: "2022 Batch", placed: "89%", avgPkg: "5.2 LPA", topPkg: "14 LPA", companies: ["Accenture", "HCL", "Cognizant"] },
];

const seminars = [
  { title: "Cloud Computing with AWS", date: "March 15, 2025", speaker: "Arjun Mehta", tag: "Cloud", tagColor: "#06b6d4", desc: "Hands-on session covering EC2, S3, Lambda and serverless architecture." },
  { title: "Intro to Machine Learning", date: "Feb 20, 2025", speaker: "Dr. Priya Singh", tag: "AI/ML", tagColor: "#6366f1", desc: "Fundamentals of supervised learning, neural networks and model evaluation." },
  { title: "Cybersecurity Essentials", date: "Jan 10, 2025", speaker: "Ravi Sharma", tag: "Security", tagColor: "#ef4444", desc: "Ethical hacking basics, penetration testing and network security fundamentals." },
  { title: "Full Stack Development", date: "Dec 5, 2024", speaker: "Neha Gupta", tag: "Dev", tagColor: "#10b981", desc: "React, Node.js and PostgreSQL — building production-grade web apps." },
];

const hackathons = [
  { title: "HackIT 2025", date: "April 1–2, 2025", prize: "₹50,000", participants: 120, winners: ["Anurag S.", "Priya M.", "Rohit K."], tag: "Upcoming", tagColor: "#10b981" },
  { title: "Code Sprint '24", date: "Nov 15, 2024", prize: "₹30,000", participants: 98, winners: ["Aryan P.", "Sneha L.", "Dev R."], tag: "Completed", tagColor: "#6366f1" },
  { title: "AI Innovation Challenge", date: "Sept 20, 2024", prize: "₹25,000", participants: 85, winners: ["Kavya T.", "Rohan S.", "Aisha M."], tag: "Completed", tagColor: "#6366f1" },
];

function useCountUp(target: number, duration = 1500) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          let start = 0;
          const step = Math.ceil(target / (duration / 16));
          const timer = setInterval(() => {
            start += step;
            if (start >= target) { setCount(target); clearInterval(timer); }
            else setCount(start);
          }, 16);
        }
      },
      { threshold: 0.3 }
    );
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [target, duration]);

  return { count, ref };
}

function StatCard({ stat }: { stat: typeof stats[0] }) {
  const numericVal = parseInt(stat.value.replace("+", ""));
  const { count, ref } = useCountUp(numericVal);
  return (
    <div ref={ref} className="stat-card" style={{ "--accent": stat.color } as React.CSSProperties}>
      <div className="stat-icon">{stat.icon}</div>
      <div className="stat-value">{count}+</div>
      <div className="stat-label">{stat.label}</div>
      <div className="stat-bar"><div className="stat-bar-fill" /></div>
    </div>
  );
}

export default function StudentDashboard() {
  const [activeNav, setActiveNav] = useState("about");

  const navItems = [
    { id: "about", label: "About Department", icon: "🏛️" },
    { id: "vision", label: "Vision & Mission", icon: "🎯" },
    { id: "faculty", label: "Our Faculty", icon: "👨‍🏫" },
    { id: "placements", label: "Placement Records", icon: "📈" },
    { id: "seminars", label: "Seminars / Webinars", icon: "🖥️" },
    { id: "hackathons", label: "Hackathons", icon: "⚡" },
  ];

  const scrollTo = (id: string) => {
    setActiveNav(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  useEffect(() => {
    const sections = navItems.map(n => document.getElementById(n.id));
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach(e => { if (e.isIntersecting) setActiveNav(e.target.id); });
      },
      { threshold: 0.3 }
    );
    sections.forEach(s => s && obs.observe(s));
    return () => obs.disconnect();
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --indigo: #6366f1;
          --indigo-light: #818cf8;
          --indigo-dim: rgba(99,102,241,0.1);
          --cyan: #06b6d4;
          --bg: #f1f5f9;
          --surface: #ffffff;
          --surface2: #f8fafc;
          --border: #e2e8f0;
          --text: #0f172a;
          --text2: #475569;
          --text3: #94a3b8;
          --radius: 16px;
          --shadow: 0 1px 3px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04);
          --shadow-hover: 0 8px 30px rgba(99,102,241,0.15);
        }

        body { font-family: 'Sora', sans-serif; background: var(--bg); color: var(--text); }

        .shell { display: flex; min-height: 100vh; }

        /* ── SIDEBAR ── */
        .sidebar {
          width: 256px; min-width: 256px; background: var(--surface);
          border-right: 1px solid var(--border);
          position: sticky; top: 0; height: 100vh;
          display: flex; flex-direction: column;
          padding: 0; overflow: hidden;
        }
        .sidebar-logo {
          padding: 24px 20px 20px;
          border-bottom: 1px solid var(--border);
          display: flex; align-items: center; gap: 10px;
        }
        .logo-mark {
          width: 36px; height: 36px; border-radius: 10px;
          background: var(--indigo); display: grid; place-items: center;
          font-size: 16px; font-weight: 700; color: white;
          font-family: 'JetBrains Mono', monospace;
        }
        .logo-text { font-size: 15px; font-weight: 700; color: var(--text); letter-spacing: -0.3px; }
        .logo-sub { font-size: 10px; color: var(--text3); font-weight: 400; margin-top: 1px; }

        .nav-section { padding: 16px 12px; flex: 1; }
        .nav-label { font-size: 10px; font-weight: 600; color: var(--text3); letter-spacing: 1px; text-transform: uppercase; padding: 0 8px; margin-bottom: 8px; }

        .nav-item {
          display: flex; align-items: center; gap: 10px;
          padding: 10px 12px; border-radius: 10px; cursor: pointer;
          font-size: 13.5px; font-weight: 500; color: var(--text2);
          transition: all 0.2s; margin-bottom: 2px; border: none;
          background: none; width: 100%; text-align: left;
          position: relative;
        }
        .nav-item:hover { background: var(--surface2); color: var(--text); }
        .nav-item.active {
          background: var(--indigo-dim); color: var(--indigo); font-weight: 600;
        }
        .nav-item.active::before {
          content: ''; position: absolute; left: 0; top: 20%; bottom: 20%;
          width: 3px; border-radius: 0 3px 3px 0; background: var(--indigo);
        }
        .nav-icon { font-size: 15px; width: 20px; text-align: center; }

        .sidebar-user {
          padding: 16px 20px; border-top: 1px solid var(--border);
          display: flex; align-items: center; gap: 10px;
        }
        .user-avatar {
          width: 36px; height: 36px; border-radius: 50%;
          background: linear-gradient(135deg, var(--indigo), var(--cyan));
          display: grid; place-items: center; font-size: 13px;
          font-weight: 700; color: white; flex-shrink: 0;
        }
        .user-name { font-size: 13px; font-weight: 600; color: var(--text); }
        .user-batch { font-size: 11px; color: var(--text3); }

        /* ── MAIN ── */
        .main { flex: 1; overflow-y: auto; }

        /* ── TOPBAR ── */
        .topbar {
          position: sticky; top: 0; z-index: 10;
          background: rgba(241,245,249,0.85); backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border);
          padding: 14px 40px; display: flex; align-items: center; justify-content: space-between;
        }
        .topbar-greeting { font-size: 14px; color: var(--text2); }
        .topbar-greeting strong { color: var(--text); font-weight: 600; }
        .topbar-actions { display: flex; align-items: center; gap: 12px; }
        .topbar-btn {
          width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--border);
          background: var(--surface); display: grid; place-items: center;
          cursor: pointer; font-size: 15px; transition: all 0.2s;
        }
        .topbar-btn:hover { border-color: var(--indigo); background: var(--indigo-dim); }

        /* ── HERO BANNER ── */
        .hero-banner {
          margin: 32px 40px 0;
          background: linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0c4a6e 100%);
          border-radius: 20px; padding: 40px 48px;
          display: flex; align-items: center; justify-content: space-between;
          overflow: hidden; position: relative;
        }
        .hero-banner::before {
          content: ''; position: absolute; inset: 0;
          background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
        }
        .hero-text { position: relative; }
        .hero-eyebrow { font-size: 11px; font-weight: 600; letter-spacing: 2px; text-transform: uppercase; color: #818cf8; margin-bottom: 10px; }
        .hero-title { font-size: 32px; font-weight: 800; color: white; line-height: 1.15; letter-spacing: -0.5px; margin-bottom: 12px; }
        .hero-sub { font-size: 14px; color: #94a3b8; line-height: 1.6; max-width: 380px; }
        .hero-badges { display: flex; gap: 8px; margin-top: 20px; }
        .hero-badge {
          padding: 6px 14px; border-radius: 100px; font-size: 11px; font-weight: 600;
          letter-spacing: 0.3px;
        }
        .hero-badge.indigo { background: rgba(99,102,241,0.2); color: #818cf8; border: 1px solid rgba(99,102,241,0.3); }
        .hero-badge.cyan { background: rgba(6,182,212,0.2); color: #67e8f9; border: 1px solid rgba(6,182,212,0.3); }
        .hero-badge.green { background: rgba(16,185,129,0.2); color: #6ee7b7; border: 1px solid rgba(16,185,129,0.3); }
        .hero-visual {
          position: relative; width: 180px; height: 120px; flex-shrink: 0;
          display: flex; align-items: center; justify-content: center;
        }
        .hero-circle {
          width: 100px; height: 100px; border-radius: 50%;
          border: 2px solid rgba(99,102,241,0.4);
          display: grid; place-items: center; font-size: 40px;
          animation: pulse-ring 3s ease-in-out infinite;
          position: relative;
        }
        .hero-circle::before {
          content: ''; position: absolute; inset: -12px; border-radius: 50%;
          border: 1px solid rgba(99,102,241,0.2);
          animation: pulse-ring 3s ease-in-out infinite 0.5s;
        }
        @keyframes pulse-ring { 0%,100%{transform:scale(1);opacity:1} 50%{transform:scale(1.05);opacity:0.8} }

        /* ── STATS ── */
        .stats-grid {
          display: grid; grid-template-columns: repeat(4, 1fr);
          gap: 16px; padding: 24px 40px 0;
        }
        .stat-card {
          background: var(--surface); border-radius: var(--radius);
          padding: 20px; border: 1px solid var(--border);
          box-shadow: var(--shadow); position: relative; overflow: hidden;
          transition: all 0.3s;
        }
        .stat-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-hover); }
        .stat-card::after {
          content: ''; position: absolute; top: 0; right: 0; bottom: 0;
          width: 4px; background: var(--accent, var(--indigo));
          border-radius: 0 var(--radius) var(--radius) 0;
        }
        .stat-icon { font-size: 22px; margin-bottom: 8px; }
        .stat-value { font-size: 28px; font-weight: 800; color: var(--text); letter-spacing: -1px; font-family: 'JetBrains Mono', monospace; }
        .stat-label { font-size: 12px; color: var(--text3); font-weight: 500; margin-top: 4px; }
        .stat-bar { height: 3px; background: var(--border); border-radius: 2px; margin-top: 16px; }
        .stat-bar-fill { height: 100%; width: 70%; background: var(--accent, var(--indigo)); border-radius: 2px; animation: bar-in 1s ease-out forwards; }
        @keyframes bar-in { from{width:0} }

        /* ── SECTION WRAPPER ── */
        .content { padding: 0 40px 60px; }
        .section { margin-top: 48px; scroll-margin-top: 80px; }
        .section-header { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 24px; }
        .section-title-group {}
        .section-eyebrow { font-size: 10px; font-weight: 600; letter-spacing: 2px; text-transform: uppercase; color: var(--indigo); margin-bottom: 4px; }
        .section-title { font-size: 22px; font-weight: 700; color: var(--text); letter-spacing: -0.3px; }
        .see-all { font-size: 12px; color: var(--indigo); font-weight: 600; cursor: pointer; padding: 6px 14px; border: 1px solid var(--indigo-dim); border-radius: 8px; background: var(--indigo-dim); transition: all 0.2s; }
        .see-all:hover { background: var(--indigo); color: white; }

        /* ── ABOUT ── */
        .about-card {
          background: var(--surface); border-radius: var(--radius);
          border: 1px solid var(--border); overflow: hidden; box-shadow: var(--shadow);
        }
        .about-top { padding: 32px; display: flex; gap: 24px; align-items: flex-start; }
        .about-icon-wrap {
          width: 56px; height: 56px; border-radius: 14px;
          background: var(--indigo-dim); display: grid; place-items: center;
          font-size: 24px; flex-shrink: 0;
        }
        .about-text h3 { font-size: 18px; font-weight: 700; margin-bottom: 8px; letter-spacing: -0.2px; }
        .about-text p { font-size: 14px; color: var(--text2); line-height: 1.7; }
        .about-stats {
          display: grid; grid-template-columns: repeat(4, 1fr);
          border-top: 1px solid var(--border);
        }
        .about-stat {
          padding: 20px; text-align: center; border-right: 1px solid var(--border);
        }
        .about-stat:last-child { border-right: none; }
        .about-stat-val { font-size: 22px; font-weight: 800; color: var(--indigo); font-family: 'JetBrains Mono', monospace; }
        .about-stat-label { font-size: 11px; color: var(--text3); margin-top: 4px; font-weight: 500; }

        /* ── VISION & MISSION ── */
        .vm-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .vm-card {
          background: var(--surface); border-radius: var(--radius);
          border: 1px solid var(--border); padding: 28px; box-shadow: var(--shadow);
          position: relative; overflow: hidden;
        }
        .vm-card::before {
          content: ''; position: absolute; top: 0; left: 0; right: 0;
          height: 3px; background: linear-gradient(90deg, var(--indigo), var(--cyan));
        }
        .vm-card h3 { font-size: 16px; font-weight: 700; margin-bottom: 12px; display: flex; align-items: center; gap: 8px; }
        .vm-card p, .vm-card li { font-size: 14px; color: var(--text2); line-height: 1.7; }
        .vm-card ul { padding-left: 0; list-style: none; display: flex; flex-direction: column; gap: 8px; }
        .vm-card li { display: flex; align-items: flex-start; gap: 8px; }
        .vm-card li::before { content: '→'; color: var(--indigo); font-weight: 600; flex-shrink: 0; margin-top: 1px; }

        /* ── FACULTY ── */
        .faculty-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
        .faculty-card {
          background: var(--surface); border-radius: var(--radius);
          border: 1px solid var(--border); overflow: hidden; box-shadow: var(--shadow);
          transition: all 0.3s; cursor: pointer;
        }
        .faculty-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-hover); }
        .faculty-banner {
          height: 80px; display: flex; align-items: center; justify-content: center;
          position: relative; overflow: hidden;
        }
        .faculty-avatar {
          width: 56px; height: 56px; border-radius: 50%;
          display: grid; place-items: center; font-size: 18px;
          font-weight: 700; color: white; border: 3px solid white;
          font-family: 'JetBrains Mono', monospace;
          box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        }
        .faculty-body { padding: 16px; }
        .faculty-name { font-size: 14px; font-weight: 700; color: var(--text); margin-bottom: 2px; }
        .faculty-role { font-size: 11px; color: var(--text3); margin-bottom: 8px; }
        .faculty-subject {
          font-size: 11px; font-weight: 600; padding: 3px 8px;
          border-radius: 6px; background: var(--indigo-dim); color: var(--indigo);
          display: inline-block;
        }

        /* ── PLACEMENTS ── */
        .placement-cards { display: flex; flex-direction: column; gap: 16px; }
        .placement-card {
          background: var(--surface); border-radius: var(--radius);
          border: 1px solid var(--border); padding: 24px; box-shadow: var(--shadow);
          display: grid; grid-template-columns: auto 1fr auto; gap: 24px; align-items: center;
          transition: all 0.3s;
        }
        .placement-card:hover { border-color: var(--indigo); box-shadow: var(--shadow-hover); }
        .placement-year-badge {
          width: 72px; height: 72px; border-radius: 16px;
          background: linear-gradient(135deg, var(--indigo), var(--cyan));
          display: grid; place-items: center; flex-shrink: 0;
        }
        .placement-year { font-size: 13px; font-weight: 700; color: white; text-align: center; line-height: 1.3; }
        .placement-info h3 { font-size: 16px; font-weight: 700; margin-bottom: 8px; }
        .placement-chips { display: flex; gap: 8px; flex-wrap: wrap; }
        .placement-chip {
          font-size: 11px; font-weight: 600; padding: 4px 10px; border-radius: 6px;
          background: var(--surface2); border: 1px solid var(--border); color: var(--text2);
        }
        .placement-metrics { display: flex; flex-direction: column; gap: 4px; text-align: right; }
        .placement-pct { font-size: 28px; font-weight: 800; color: #10b981; font-family: 'JetBrains Mono', monospace; }
        .placement-pct-label { font-size: 11px; color: var(--text3); }

        /* ── SEMINARS ── */
        .seminars-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
        .seminar-card {
          background: var(--surface); border-radius: var(--radius);
          border: 1px solid var(--border); padding: 24px; box-shadow: var(--shadow);
          display: flex; flex-direction: column; gap: 12px; transition: all 0.3s;
        }
        .seminar-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-hover); border-color: var(--indigo); }
        .seminar-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
        .seminar-tag {
          font-size: 10px; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase;
          padding: 4px 10px; border-radius: 6px; flex-shrink: 0;
        }
        .seminar-title { font-size: 15px; font-weight: 700; color: var(--text); line-height: 1.3; }
        .seminar-desc { font-size: 13px; color: var(--text2); line-height: 1.6; }
        .seminar-footer { display: flex; align-items: center; justify-content: space-between; padding-top: 8px; border-top: 1px solid var(--border); }
        .seminar-meta { font-size: 12px; color: var(--text3); }
        .seminar-meta span { font-weight: 600; color: var(--text2); }
        .seminar-btn {
          font-size: 12px; font-weight: 600; color: var(--indigo);
          background: var(--indigo-dim); border: none; padding: 6px 14px;
          border-radius: 8px; cursor: pointer; transition: all 0.2s;
        }
        .seminar-btn:hover { background: var(--indigo); color: white; }

        /* ── HACKATHONS ── */
        .hackathon-cards { display: flex; flex-direction: column; gap: 16px; }
        .hackathon-card {
          background: var(--surface); border-radius: var(--radius);
          border: 1px solid var(--border); padding: 28px; box-shadow: var(--shadow);
          display: grid; grid-template-columns: 1fr auto; gap: 24px; transition: all 0.3s;
        }
        .hackathon-card:hover { border-color: #f59e0b; box-shadow: 0 8px 30px rgba(245,158,11,0.12); }
        .hackathon-tag {
          font-size: 10px; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase;
          padding: 4px 10px; border-radius: 6px; margin-bottom: 8px; display: inline-block;
        }
        .hackathon-title { font-size: 18px; font-weight: 800; color: var(--text); letter-spacing: -0.3px; margin-bottom: 4px; }
        .hackathon-date { font-size: 13px; color: var(--text3); margin-bottom: 16px; }
        .hackathon-winners { display: flex; gap: 8px; flex-wrap: wrap; }
        .winner-pill {
          font-size: 12px; font-weight: 600; padding: 5px 12px; border-radius: 100px;
          background: linear-gradient(135deg, #fef3c7, #fde68a);
          color: #92400e; border: 1px solid #fbbf24; display: flex; align-items: center; gap: 4px;
        }
        .hackathon-stats { display: flex; flex-direction: column; align-items: flex-end; gap: 16px; }
        .hackathon-prize { text-align: right; }
        .hackathon-prize-val { font-size: 22px; font-weight: 800; color: #f59e0b; font-family: 'JetBrains Mono', monospace; }
        .hackathon-prize-label { font-size: 11px; color: var(--text3); }
        .hackathon-participants { text-align: right; }
        .hackathon-participants-val { font-size: 16px; font-weight: 700; color: var(--text); font-family: 'JetBrains Mono', monospace; }
        .hackathon-participants-label { font-size: 11px; color: var(--text3); }

        /* ── FOOTER ── */
        .portal-footer {
          margin: 0 40px; padding: 32px; background: #0f172a;
          border-radius: 20px 20px 0 0; text-align: center; margin-top: 48px;
        }
        .footer-logo { font-size: 18px; font-weight: 800; color: white; letter-spacing: -0.3px; margin-bottom: 8px; }
        .footer-sub { font-size: 13px; color: #64748b; }

        @media (max-width: 1024px) {
          .stats-grid, .faculty-grid { grid-template-columns: repeat(2, 1fr); }
          .about-stats { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>

      <div className="shell">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-logo">
            <div className="logo-mark">SH</div>
            <div>
              <div className="logo-text">StudentHub</div>
              <div className="logo-sub">IT Department Portal</div>
            </div>
          </div>

          <nav className="nav-section">
            <div className="nav-label">Navigation</div>
            {navItems.map(item => (
              <button
                key={item.id}
                className={`nav-item${activeNav === item.id ? " active" : ""}`}
                onClick={() => scrollTo(item.id)}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </nav>

          <div className="sidebar-user">
            <div className="user-avatar">AS</div>
            <div>
              <div className="user-name">Anurag S.</div>
              <div className="user-batch">IT — 2022 Batch</div>
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="main">
          {/* Topbar */}
          <div className="topbar">
            <div className="topbar-greeting">
              Good morning, <strong>Anurag</strong> 👋 &nbsp;—&nbsp; Here's what's happening in the IT department.
            </div>
            <div className="topbar-actions">
              <button className="topbar-btn">🔔</button>
              <button className="topbar-btn">⚙️</button>
            </div>
          </div>

          {/* Hero Banner */}
          <div className="hero-banner">
            <div className="hero-text">
              <div className="hero-eyebrow">Department of Information Technology</div>
              <div className="hero-title">Welcome back,<br />Anurag! 🚀</div>
              <div className="hero-sub">Stay updated with department events, faculty, placements and more — all in one place.</div>
              <div className="hero-badges">
                <span className="hero-badge indigo">🎓 Active Student</span>
                <span className="hero-badge cyan">💡 IT — 2022</span>
                <span className="hero-badge green">✅ Profile Complete</span>
              </div>
            </div>
            <div className="hero-visual">
              <div className="hero-circle">🏛️</div>
            </div>
          </div>

          {/* Stats */}
          <div className="stats-grid">
            {stats.map(s => <StatCard key={s.label} stat={s} />)}
          </div>

          {/* Content sections */}
          <div className="content">

            {/* About Department */}
            <section className="section" id="about">
              <div className="section-header">
                <div className="section-title-group">
                  <div className="section-eyebrow">Overview</div>
                  <div className="section-title">About Department</div>
                </div>
              </div>
              <div className="about-card">
                <div className="about-top">
                  <div className="about-icon-wrap">🏛️</div>
                  <div className="about-text">
                    <h3>Department of Information Technology</h3>
                    <p>Established in 2005, the Department of IT has been at the forefront of technology education. With state-of-the-art labs, industry partnerships, and a vibrant student community, we prepare students for the challenges of tomorrow's digital world. Our curriculum blends theory with hands-on practice, guided by experienced faculty who are active contributors to research and industry.</p>
                  </div>
                </div>
                <div className="about-stats">
                  <div className="about-stat"><div className="about-stat-val">20+</div><div className="about-stat-label">Faculty Members</div></div>
                  <div className="about-stat"><div className="about-stat-val">5</div><div className="about-stat-label">Research Labs</div></div>
                  <div className="about-stat"><div className="about-stat-val">2005</div><div className="about-stat-label">Established</div></div>
                  <div className="about-stat"><div className="about-stat-val">NAAC A+</div><div className="about-stat-label">Accreditation</div></div>
                </div>
              </div>
            </section>

            {/* Vision & Mission */}
            <section className="section" id="vision">
              <div className="section-header">
                <div className="section-title-group">
                  <div className="section-eyebrow">Purpose</div>
                  <div className="section-title">Vision & Mission</div>
                </div>
              </div>
              <div className="vm-grid">
                <div className="vm-card">
                  <h3>🎯 Vision</h3>
                  <p>To be a center of excellence in Information Technology education, fostering innovation and producing globally competent professionals who drive digital transformation across industries.</p>
                </div>
                <div className="vm-card">
                  <h3>🚀 Mission</h3>
                  <ul>
                    <li>Provide quality education aligned with industry standards</li>
                    <li>Encourage research, innovation, and entrepreneurship</li>
                    <li>Develop ethical, socially responsible IT professionals</li>
                    <li>Build strong industry-academia partnerships</li>
                    <li>Foster a culture of continuous learning and collaboration</li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Our Faculty */}
            <section className="section" id="faculty">
              <div className="section-header">
                <div className="section-title-group">
                  <div className="section-eyebrow">Team</div>
                  <div className="section-title">Our Faculty</div>
                </div>
                <button className="see-all">View All →</button>
              </div>
              <div className="faculty-grid">
                {faculty.map(f => (
                  <div className="faculty-card" key={f.name}>
                    <div className="faculty-banner" style={{ background: `linear-gradient(135deg, ${f.color}22, ${f.color}44)` }}>
                      <div className="faculty-avatar" style={{ background: `linear-gradient(135deg, ${f.color}, ${f.color}cc)` }}>
                        {f.initial}
                      </div>
                    </div>
                    <div className="faculty-body">
                      <div className="faculty-name">{f.name}</div>
                      <div className="faculty-role">{f.role}</div>
                      <div className="faculty-subject">{f.subject}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Placement Records */}
            <section className="section" id="placements">
              <div className="section-header">
                <div className="section-title-group">
                  <div className="section-eyebrow">Career</div>
                  <div className="section-title">Placement Records</div>
                </div>
              </div>
              <div className="placement-cards">
                {placements.map(p => (
                  <div className="placement-card" key={p.batch}>
                    <div className="placement-year-badge">
                      <div className="placement-year">{p.batch.split(" ")[0]}<br />Batch</div>
                    </div>
                    <div className="placement-info">
                      <h3>{p.batch}</h3>
                      <div className="placement-chips">
                        <span className="placement-chip">Avg: {p.avgPkg}</span>
                        <span className="placement-chip">Top: {p.topPkg}</span>
                        {p.companies.map(c => <span key={c} className="placement-chip">{c}</span>)}
                      </div>
                    </div>
                    <div className="placement-metrics">
                      <div className="placement-pct">{p.placed}</div>
                      <div className="placement-pct-label">Placed</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Seminars */}
            <section className="section" id="seminars">
              <div className="section-header">
                <div className="section-title-group">
                  <div className="section-eyebrow">Learning</div>
                  <div className="section-title">Seminars & Webinars</div>
                </div>
                <button className="see-all">View All →</button>
              </div>
              <div className="seminars-grid">
                {seminars.map(s => (
                  <div className="seminar-card" key={s.title}>
                    <div className="seminar-header">
                      <div className="seminar-title">{s.title}</div>
                      <span className="seminar-tag" style={{ background: `${s.tagColor}18`, color: s.tagColor, border: `1px solid ${s.tagColor}30` }}>{s.tag}</span>
                    </div>
                    <div className="seminar-desc">{s.desc}</div>
                    <div className="seminar-footer">
                      <div className="seminar-meta">🗓 {s.date} &nbsp;·&nbsp; 👤 <span>{s.speaker}</span></div>
                      <button className="seminar-btn">View Details</button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Hackathons */}
            <section className="section" id="hackathons">
              <div className="section-header">
                <div className="section-title-group">
                  <div className="section-eyebrow">Compete</div>
                  <div className="section-title">Hackathons</div>
                </div>
                <button className="see-all">View All →</button>
              </div>
              <div className="hackathon-cards">
                {hackathons.map(h => (
                  <div className="hackathon-card" key={h.title}>
                    <div>
                      <span className="hackathon-tag" style={{ background: `${h.tagColor}18`, color: h.tagColor, border: `1px solid ${h.tagColor}30` }}>{h.tag}</span>
                      <div className="hackathon-title">{h.title}</div>
                      <div className="hackathon-date">📅 {h.date} &nbsp;·&nbsp; 👥 {h.participants} participants</div>
                      <div className="hackathon-winners">
                        {h.winners.map(w => (
                          <span key={w} className="winner-pill">🏆 {w}</span>
                        ))}
                      </div>
                    </div>
                    <div className="hackathon-stats">
                      <div className="hackathon-prize">
                        <div className="hackathon-prize-val">{h.prize}</div>
                        <div className="hackathon-prize-label">Prize Pool</div>
                      </div>
                      <div className="hackathon-participants">
                        <div className="hackathon-participants-val">{h.participants}</div>
                        <div className="hackathon-participants-label">Participants</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

          </div>

          {/* Footer */}
          <div className="portal-footer">
            <div className="footer-logo">StudentHub — IT Department</div>
            <div className="footer-sub">© 2025 Department of Information Technology. All rights reserved.</div>
          </div>
        </main>
      </div>
    </>
  );
}