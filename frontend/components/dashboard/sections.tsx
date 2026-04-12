"use client";
import { FadeUp } from "../shared/FadeUp";
import { PLACEMENTS, SEMINARS, HACKATHONS } from "../../data/dashboard";

export function PlacementsSection() {
  return (
    <div style={{ background: "linear-gradient(135deg,rgba(240,253,244,0.9) 0%,rgba(209,250,229,0.6) 100%)" }}>
      <div className="wrap">
        <section className="section" id="placements">
          <div className="section-inner" style={{ borderTopColor: "rgba(167,243,208,0.4)" }}>
            <style>{`
              .place-list { display: flex; flex-direction: column; gap: 14px; }
              .place-row { background: rgba(255,255,255,0.88); backdrop-filter: blur(8px); border-radius: 20px; padding: 28px 32px; border: 1px solid rgba(255,255,255,0.95); display: grid; grid-template-columns: 88px 1fr auto; gap: 28px; align-items: center; transition: all .25s; position: relative; box-shadow: 0 2px 12px rgba(0,0,0,0.04); }
              .place-row:hover { border-color: #bfdbfe; box-shadow: 0 8px 32px rgba(37,99,235,0.1); transform: translateX(4px); }
              .place-yr { font-size: 32px; font-weight: 900; color: #0f172a; letter-spacing: -1px; font-family: 'DM Mono',monospace; line-height: 1; }
              .place-yr-lbl { font-size: 10px; color: #94a3b8; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; }
              .place-divider { position: absolute; left: 144px; top: 20%; bottom: 20%; width: 1px; background: #e2e8f0; }
              .place-info h3 { font-size: 15px; font-weight: 700; margin-bottom: 10px; }
              .place-right { text-align: right; flex-shrink: 0; }
              .place-pct { font-size: 38px; font-weight: 900; letter-spacing: -2px; font-family: 'DM Mono',monospace; line-height: 1; }
              .place-pct-l { font-size: 10px; color: #94a3b8; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin-top: 2px; }
              .place-pkg { font-size: 12px; color: #64748b; margin-top: 6px; }
              @media (max-width: 900px) { .place-row { grid-template-columns: 1fr; } .place-divider { display: none; } }
            `}</style>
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
  );
}

export function SeminarsSection() {
  return (
    <div className="wrap">
      <section className="section" id="seminars">
        <div className="section-inner">
          <style>{`
            .sem-grid { display: grid; grid-template-columns: repeat(2,1fr); gap: 16px; }
            .sem-card { background: rgba(255,255,255,0.88); backdrop-filter: blur(8px); border-radius: 22px; padding: 28px; border: 1px solid rgba(255,255,255,0.95); transition: all .25s; display: flex; flex-direction: column; gap: 14px; box-shadow: 0 2px 12px rgba(0,0,0,0.04); }
            .sem-card:hover { transform: translateY(-3px); box-shadow: 0 12px 36px rgba(37,99,235,0.1); border-color: #bfdbfe; }
            .sem-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
            .sem-tag { font-size: 9px; font-weight: 700; letter-spacing: 1px; text-transform: uppercase; padding: 4px 10px; border-radius: 6px; flex-shrink: 0; }
            .sem-title { font-size: 16px; font-weight: 700; letter-spacing: -0.3px; line-height: 1.3; }
            .sem-bottom { display: flex; align-items: center; justify-content: space-between; padding-top: 14px; border-top: 1px solid rgba(226,232,240,0.5); }
            .sem-meta { font-size: 12px; color: #94a3b8; }
            .sem-meta b { color: #475569; font-weight: 600; }
            .sem-btn { font-size: 11px; font-weight: 700; color: #1d4ed8; background: rgba(239,246,255,0.8); border: 1px solid #bfdbfe; padding: 7px 16px; border-radius: 8px; cursor: pointer; transition: all .15s; }
            .sem-btn:hover { background: #2563eb; color: #fff; border-color: #2563eb; }
            @media (max-width: 900px) { .sem-grid { grid-template-columns: 1fr; } }
          `}</style>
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
  );
}

export function HackathonsSection() {
  return (
    <div style={{ background: "linear-gradient(135deg,rgba(255,251,235,0.9) 0%,rgba(254,243,199,0.6) 100%)" }}>
      <div className="wrap">
        <section className="section" id="hackathons">
          <div className="section-inner" style={{ borderTopColor: "rgba(253,230,138,0.5)" }}>
            <style>{`
              .hack-list { display: flex; flex-direction: column; gap: 14px; }
              .hack-card { background: rgba(255,255,255,0.88); backdrop-filter: blur(8px); border-radius: 22px; padding: 32px; border: 1px solid rgba(255,255,255,0.95); transition: all .25s; display: grid; grid-template-columns: 1fr auto; gap: 32px; align-items: center; box-shadow: 0 2px 12px rgba(0,0,0,0.04); }
              .hack-card:hover { border-color: #fde68a; box-shadow: 0 12px 40px rgba(217,119,6,0.1); transform: translateY(-2px); }
              .hack-status { font-size: 9px; font-weight: 700; letter-spacing: 1.5px; text-transform: uppercase; padding: 4px 10px; border-radius: 6px; display: inline-block; margin-bottom: 10px; }
              .hack-title { font-size: 22px; font-weight: 900; letter-spacing: -0.8px; margin-bottom: 4px; }
              .hack-date { font-size: 12px; color: #94a3b8; margin-bottom: 16px; }
              .winners { display: flex; gap: 8px; flex-wrap: wrap; }
              .wpill { font-size: 11px; font-weight: 700; padding: 6px 14px; border-radius: 100px; background: #fffbeb; color: #92400e; border: 1px solid #fde68a; transition: transform .15s; }
              .wpill:hover { transform: scale(1.05); }
              .hack-right { display: flex; flex-direction: column; align-items: flex-end; gap: 16px; }
              .prize-v { font-size: 30px; font-weight: 900; color: #d97706; letter-spacing: -1px; font-family: 'DM Mono',monospace; line-height: 1; }
              .prize-l { font-size: 10px; color: #94a3b8; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
              .part-v { font-size: 18px; font-weight: 800; font-family: 'DM Mono',monospace; color: #0f172a; line-height: 1; }
              .part-l { font-size: 10px; color: #94a3b8; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; }
              @media (max-width: 900px) { .hack-card { grid-template-columns: 1fr; } }
            `}</style>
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
  );
}

export function Footer() {
  return (
    <footer style={{ background: "#0c1225", color: "#fff", padding: "52px 32px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 36, height: 36, borderRadius: 9, background: "rgba(255,255,255,0.08)", display: "grid", placeItems: "center", fontSize: 13, fontWeight: 700, fontFamily: "'DM Mono',monospace", border: "1px solid rgba(255,255,255,0.1)" }}>SH</div>
        <div>
          <div style={{ fontSize: 15, fontWeight: 700 }}>StudentHub</div>
          <div style={{ fontSize: 11, color: "#475569" }}>Department of Information Technology</div>
        </div>
      </div>
      <div style={{ fontSize: 12, color: "#334155" }}>© 2025 All rights reserved.</div>
    </footer>
  );
}
