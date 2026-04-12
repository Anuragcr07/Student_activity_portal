// ─── VisionSection ────────────────────────────────────────────────────────────
"use client";
import { FadeUp } from "../shared/FadeUp";

export function VisionSection() {
  return (
    <div style={{ background: "linear-gradient(135deg,rgba(238,242,255,0.9) 0%,rgba(237,233,254,0.7) 100%)", marginTop: -1 }}>
      <div className="wrap">
        <section className="section" id="vision">
          <div className="section-inner" style={{ borderTopColor: "rgba(196,181,253,0.3)" }}>
            <style>{`
              .vm-wrap { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
              .vm-card { background: rgba(255,255,255,0.85); backdrop-filter: blur(8px); border-radius: 22px; padding: 38px; border: 1px solid rgba(255,255,255,0.9); position: relative; overflow: hidden; box-shadow: 0 4px 24px rgba(37,99,235,0.05); transition: transform .3s, box-shadow .3s; }
              .vm-card:hover { transform: translateY(-4px); box-shadow: 0 16px 48px rgba(37,99,235,0.1); }
              .vm-top-bar { position: absolute; top: 0; left: 0; right: 0; height: 3px; }
              .vm-icon { font-size: 30px; margin-bottom: 16px; animation: floatY 4s ease-in-out infinite; display: inline-block; }
              .vm-title { font-size: 22px; font-weight: 800; letter-spacing: -0.5px; margin-bottom: 14px; }
              .vm-text { font-size: 14px; color: #475569; line-height: 1.85; }
              .vm-list { list-style: none; display: flex; flex-direction: column; gap: 10px; }
              .vm-list li { display: flex; align-items: flex-start; gap: 10px; font-size: 14px; color: #475569; line-height: 1.6; }
              .vm-list li::before { content: '→'; color: #2563eb; font-weight: 700; flex-shrink: 0; font-family: 'DM Mono',monospace; }
              @media (max-width: 900px) { .vm-wrap { grid-template-columns: 1fr; } }
            `}</style>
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
                  <div className="vm-text">To be a center of excellence in IT education, fostering innovation and producing globally competent professionals who drive digital transformation across industries.</div>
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
  );
}
