"use client";

interface HeroSectionProps {
  studentName: string;
  batch: string;
  cgpa: number | string;
}

export function HeroSection({ studentName, batch, cgpa }: HeroSectionProps) {
  
  const firstName = studentName ? studentName.split(" ")[0] : "User";

  return (
    <div className="hero-card">
      <style>{`
        .hero-card {
          margin-top: 100px; padding: 60px; border-radius: 32px;
          background: #0f172a; position: relative; overflow: hidden;
          color: white; display: flex; justify-content: space-between; align-items: center;
          animation: fadeIn 0.8s ease-out;
        }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        
        .hero-bg-glow {
          position: absolute; width: 400px; height: 400px;
          background: radial-gradient(circle, rgba(37, 99, 235, 0.4) 0%, transparent 70%);
          top: -150px; right: -100px; pointer-events: none;
        }
        .hero-tag {
          display: inline-flex; align-items: center; gap: 8px;
          background: rgba(255,255,255,0.1); padding: 6px 14px;
          border-radius: 100px; font-size: 12px; font-weight: 600;
          color: #93c5fd; border: 1px solid rgba(255,255,255,0.1); margin-bottom: 24px;
        }
        .hero-h1 { font-size: 52px; font-weight: 800; letter-spacing: -2px; line-height: 1.1; margin-bottom: 16px; }
        .hero-h1 span { background: linear-gradient(to right, #60a5fa, #a78bfa); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
        .hero-p { color: #94a3b8; font-size: 18px; max-width: 500px; line-height: 1.6; }
        
        .hero-stats { display: flex; gap: 32px; margin-top: 40px; }
        .stat-item { display: flex; flex-direction: column; }
        .stat-val { font-size: 24px; font-weight: 800; color: white; }
        .stat-lbl { font-size: 12px; color: #64748b; text-transform: uppercase; font-weight: 700; }
        
        @media (max-width: 900px) {
          .hero-card { padding: 40px 30px; flex-direction: column; text-align: center; align-items: center; }
          .hero-p { margin: 0 auto; }
          .hero-stats { justify-content: center; }
        }
      `}</style>
      
      <div className="hero-bg-glow" />
      
      <div className="hero-left">
        <div className="hero-tag">
          <span style={{ width: 8, height: 8, background: '#22c55e', borderRadius: '50%' }}></span>
          System Status: Operational
        </div>
        <h1 className="hero-h1">Welcome back,<br /><span>{firstName}.</span></h1>
        <p className="hero-p">Access your academic resources, connect with faculty, and track your career milestones all in one place.</p>
        
        <div className="hero-stats">
          <div className="stat-item">
            <span className="stat-val">{batch || "N/A"}</span>
            <span className="stat-lbl">Academic Level</span>
          </div>
          <div className="stat-item">
            <span className="stat-val">IT Dept</span>
            <span className="stat-lbl">Department</span>
          </div>
          <div className="stat-item">
            <span className="stat-val">{cgpa || "0.0"}</span>
            <span className="stat-lbl">Current CGPA</span>
          </div>
        </div>
      </div>
      
      <div className="hero-right">
        <div style={{ 
          width: 200, height: 200, borderRadius: '40px', border: '1px solid rgba(255,255,255,0.1)',
          transform: 'rotate(15deg)', display: 'grid', placeItems: 'center', background: 'rgba(255,255,255,0.03)'
        }}>
           <div style={{ width: 140, height: 140, borderRadius: '30px', background: 'rgba(37,99,235,0.2)', border: '1px solid rgba(37,99,235,0.3)' }}></div>
        </div>
      </div>
    </div>
  );
}