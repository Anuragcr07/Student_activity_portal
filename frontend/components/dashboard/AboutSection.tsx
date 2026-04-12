"use client";
import { FadeUp } from "../shared/FadeUp";

export function AboutSection() {
  const cards = [
    { icon: "🔬", bg: "#eff6ff", title: "Research-driven Learning", desc: "Active research labs in AI, cloud systems, and cybersecurity with faculty publishing in top-tier journals." },
    { icon: "🤝", bg: "#f0fdf4", title: "Industry Partnerships", desc: "Collaborations with Google, Microsoft, TCS and 40+ companies for internships and placements." },
    { icon: "🏆", bg: "#fffbeb", title: "Award-winning Students", desc: "Our students have won national-level hackathons and contributed to open-source projects worldwide." },
  ];

  return (
    <section className="section" id="about">
      <div className="section-inner">
        <style>{`
          .about-wrap { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
          .about-main { background: rgba(255,255,255,0.85); backdrop-filter: blur(8px); border-radius: 22px; padding: 40px; border: 1px solid rgba(255,255,255,0.9); box-shadow: 0 4px 24px rgba(37,99,235,0.06); }
          .about-main h3 { font-size: 22px; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 14px; }
          .about-main p { font-size: 14px; color: #475569; line-height: 1.85; }
          .mini-stats { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 28px; }
          .ms { background: linear-gradient(135deg,#eff6ff,#e0f2fe); border-radius: 14px; padding: 16px; border: 1px solid rgba(147,197,253,0.4); transition: transform .2s; }
          .ms:hover { transform: translateY(-2px); }
          .ms-val { font-size: 24px; font-weight: 800; color: #1d4ed8; letter-spacing: -1px; font-family: 'DM Mono',monospace; }
          .ms-lbl { font-size: 10px; color: #60a5fa; font-weight: 700; margin-top: 2px; text-transform: uppercase; letter-spacing: 0.5px; }
          .about-side { display: flex; flex-direction: column; gap: 14px; }
          .asc { background: rgba(255,255,255,0.85); backdrop-filter: blur(8px); border-radius: 18px; padding: 22px; border: 1px solid rgba(255,255,255,0.9); display: flex; align-items: flex-start; gap: 14px; flex: 1; box-shadow: 0 2px 12px rgba(0,0,0,0.04); transition: all .25s; }
          .asc:hover { transform: translateX(4px); box-shadow: 0 6px 24px rgba(37,99,235,0.08); }
          .asc-icon { width: 42px; height: 42px; border-radius: 12px; display: grid; place-items: center; font-size: 18px; flex-shrink: 0; }
          .asc-t { font-size: 14px; font-weight: 700; margin-bottom: 4px; }
          .asc-d { font-size: 13px; color: #64748b; line-height: 1.55; }
          @media (max-width: 900px) { .about-wrap { grid-template-columns: 1fr; } }
        `}</style>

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
              <p>Established in 2005, the Department of IT has been at the forefront of technology education. With state-of-the-art labs, industry partnerships, and a vibrant student community, we prepare students for tomorrow's digital challenges.</p>
              <div className="mini-stats">
                <div className="ms"><div className="ms-val">20+</div><div className="ms-lbl">Faculty</div></div>
                <div className="ms"><div className="ms-val">5</div><div className="ms-lbl">Research Labs</div></div>
                <div className="ms"><div className="ms-val">2005</div><div className="ms-lbl">Founded</div></div>
                <div className="ms"><div className="ms-val">A+</div><div className="ms-lbl">NAAC Grade</div></div>
              </div>
            </div>
          </FadeUp>
          <div className="about-side">
            {cards.map((a, i) => (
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
  );
}
