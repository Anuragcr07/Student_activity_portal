"use client";
import { FadeUp } from "../shared/FadeUp";
import { FACULTY } from "../../data/dashboard";

export function FacultyGrid() {
  return (
    <div className="wrap">
      <section className="section" id="faculty">
        <div className="section-inner">
          <style>{`
            .fac-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 16px; }
            .fac-card { background: rgba(255,255,255,0.9); border-radius: 22px; overflow: hidden; border: 1px solid rgba(255,255,255,0.95); transition: all .3s; cursor: pointer; box-shadow: 0 2px 12px rgba(0,0,0,0.04); }
            .fac-card:hover { transform: translateY(-6px); box-shadow: 0 20px 48px rgba(0,0,0,0.1); }
            .fac-top { height: 100px; display: flex; align-items: flex-end; padding: 0 0 0 20px; position: relative; overflow: hidden; }
            .fac-bg-n { position: absolute; right: -8px; top: -8px; font-size: 80px; font-weight: 900; font-family: 'DM Mono',monospace; opacity: 0.07; color: #fff; line-height: 1; user-select: none; }
            .fac-av { width: 52px; height: 52px; border-radius: 50%; display: grid; place-items: center; font-size: 16px; font-weight: 700; color: #fff; font-family: 'DM Mono',monospace; border: 3px solid rgba(255,255,255,0.6); margin-bottom: -20px; position: relative; z-index: 1; box-shadow: 0 6px 16px rgba(0,0,0,0.2); }
            .fac-body { padding: 28px 20px 22px; }
            .fac-name { font-size: 14px; font-weight: 700; margin-bottom: 2px; }
            .fac-role { font-size: 11px; color: #94a3b8; margin-bottom: 10px; }
            .fac-tag { font-size: 10px; font-weight: 700; padding: 4px 10px; border-radius: 6px; text-transform: uppercase; letter-spacing: 0.5px; display: inline-block; }
            .fac-exp { font-size: 11px; color: #64748b; margin-top: 8px; }
            @media (max-width: 900px) { .fac-grid { grid-template-columns: repeat(2,1fr); } }
          `}</style>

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
  );
}
