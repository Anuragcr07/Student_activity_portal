"use client";

interface HeroSectionProps {
  studentName?: string;
  batch?: string;
}

export function HeroSection({ studentName = "Anurag", batch = "2022" }: HeroSectionProps) {
  return (
    <div className="hero">
      <style>{`
        .hero {
          margin: 24px 0; border-radius: 28px; overflow: hidden;
          position: relative; padding: 64px 72px;
          min-height: 300px; display: flex; align-items: center; justify-content: space-between; gap: 40px;
          background: #0c1225;
          animation: fadeUp 0.7s ease 0.1s both;
        }
        .hero-blob1 { position: absolute; width: 500px; height: 500px; border-radius: 50%; background: radial-gradient(circle,#2563eb28 0%,transparent 70%); top: -180px; right: 80px; animation: blobMove 12s ease-in-out infinite; }
        .hero-blob2 { position: absolute; width: 350px; height: 350px; border-radius: 50%; background: radial-gradient(circle,#0891b220 0%,transparent 70%); bottom: -100px; left: 280px; animation: blobMove 15s ease-in-out infinite reverse; }
        .hero-blob3 { position: absolute; width: 200px; height: 200px; border-radius: 50%; background: radial-gradient(circle,#05966918 0%,transparent 70%); top: 20px; left: 60%; animation: blobMove 10s ease-in-out infinite 2s; }
        .hero-dots { position: absolute; inset: 0; background-image: radial-gradient(circle,rgba(255,255,255,0.06) 1px,transparent 1px); background-size: 28px 28px; }
        .hero-content { position: relative; flex: 1; }
        .hero-eyebrow { display: inline-flex; align-items: center; gap: 8px; font-size: 10px; font-weight: 700; letter-spacing: 2.5px; text-transform: uppercase; color: #60a5fa; margin-bottom: 20px; font-family: 'DM Mono', monospace; animation: fadeUp 0.6s ease 0.3s both; }
        .hero-eyebrow::before { content: ''; width: 20px; height: 1px; background: #60a5fa; display: block; }
        .hero-title { font-size: 54px; font-weight: 900; color: #fff; line-height: 1.0; letter-spacing: -3px; margin-bottom: 16px; animation: fadeUp 0.6s ease 0.4s both; }
        .hero-title span { background: linear-gradient(135deg,#60a5fa,#38bdf8,#34d399); background-size: 200% auto; -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; animation: shimmer 4s linear infinite; }
        .hero-sub { font-size: 15px; color: #94a3b8; line-height: 1.65; max-width: 400px; margin-bottom: 28px; animation: fadeUp 0.6s ease 0.5s both; }
        .hero-pills { display: flex; gap: 8px; flex-wrap: wrap; animation: fadeUp 0.6s ease 0.6s both; }
        .hero-visual { position: relative; flex-shrink: 0; animation: fadeUp 0.6s ease 0.4s both; }
        .hero-orb { width: 160px; height: 160px; border-radius: 50%; border: 1px solid rgba(255,255,255,0.07); display: grid; place-items: center; position: relative; animation: spin 16s linear infinite; }
        .hero-orb::before { content: ''; position: absolute; inset: -20px; border-radius: 50%; border: 1px dashed rgba(96,165,250,0.15); }
        .hero-orb::after { content: ''; position: absolute; inset: -40px; border-radius: 50%; border: 1px dashed rgba(96,165,250,0.08); }
        .hero-orb-inner { font-size: 56px; animation: spin 16s linear infinite reverse; }
        @media (max-width: 900px) { .hero { padding: 40px; } .hero-title { font-size: 36px; } .hero-visual { display: none; } }
      `}</style>

      <div className="hero-blob1" />
      <div className="hero-blob2" />
      <div className="hero-blob3" />
      <div className="hero-dots" />
      <div className="hero-content">
        <div className="hero-eyebrow">Department of Information Technology</div>
        <div className="hero-title">
          Welcome back,<br /><span>{studentName}.</span>
        </div>
        <div className="hero-sub">
          Stay updated with everything happening in your department — events, faculty, placements, and more.
        </div>
        <div className="hero-pills">
          <span className="pill pill-blue">◈ Active Student</span>
          <span className="pill pill-cyan">◉ IT — {batch}</span>
          <span className="pill pill-green">◆ Profile Complete</span>
        </div>
      </div>
      <div className="hero-visual">
        <div className="hero-orb"><span className="hero-orb-inner">🏛️</span></div>
      </div>
    </div>
  );
}
