"use client";
import { FadeUp } from "../shared/FadeUp";

export function FacultyGrid({ data, loading }: { data: any[], loading: boolean }) {
  return (
    <div className="wrap">
      <section className="section" id="faculty">
        <div className="section-inner">
          <style>{`
            .fac-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 16px; }
            .fac-card { background: rgba(255,255,255,0.9); border-radius: 22px; overflow: hidden; border: 1px solid rgba(255,255,255,0.95); transition: all .3s; cursor: pointer; box-shadow: 0 2px 12px rgba(0,0,0,0.04); }
            .fac-top { height: 100px; display: flex; align-items: flex-end; padding: 0 0 0 20px; position: relative; overflow: hidden; background: #2563eb; }
            .fac-av { width: 52px; height: 52px; border-radius: 50%; display: grid; place-items: center; font-size: 16px; font-weight: 700; color: #fff; border: 3px solid rgba(255,255,255,0.6); margin-bottom: -20px; position: relative; z-index: 1; background: #1d4ed8; }
            .fac-body { padding: 28px 20px 22px; }
            .fac-name { font-size: 14px; font-weight: 700; margin-bottom: 2px; }
            .fac-role { font-size: 11px; color: #94a3b8; margin-bottom: 10px; }
            .fac-tag { font-size: 10px; font-weight: 700; padding: 4px 10px; border-radius: 6px; text-transform: uppercase; background: #eff6ff; color: #2563eb; display: inline-block; }
            @media (max-width: 900px) { .fac-grid { grid-template-columns: repeat(2,1fr); } }
          `}</style>

          <FadeUp>
            <div className="sec-head">
              <div>
                <div className="sec-label">Meet the Team</div>
                <div className="sec-title">Our Faculty</div>
              </div>
            </div>
          </FadeUp>

          <div className="fac-grid">
            {loading ? (
              <p>Loading Faculty...</p>
            ) : data.length === 0 ? (
              <p style={{ color: '#94a3b8' }}>No faculty added yet.</p>
            ) : (
              data.map((f, i) => (
                <FadeUp key={f.id} delay={i * 50}>
                  <div className="fac-card">
                    <div className="fac-top">
                      <div className="fac-av">{f.title[0]}</div>
                    </div>
                    <div className="fac-body">
                      <div className="fac-name">{f.title}</div>
                      <div className="fac-role">{f.subtitle}</div>
                      <div className="fac-tag">{f.tags[0] || "Professor"}</div>
                      <div style={{ fontSize: '11px', marginTop: '8px', color: '#64748b' }}>{f.body}</div>
                    </div>
                  </div>
                </FadeUp>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}