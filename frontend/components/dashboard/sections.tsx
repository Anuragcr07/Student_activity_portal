"use client";
import { FadeUp } from "../shared/FadeUp";

export function PlacementsSection({ data }: { data: any[] }) {
  return (
    <div style={{ background: "linear-gradient(135deg,rgba(240,253,244,0.9) 0%,rgba(209,250,229,0.6) 100%)" }}>
      <div className="wrap">
        <section className="section" id="placements">
          <div className="section-inner">
            <FadeUp><div className="sec-title">Placement Records</div></FadeUp>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {data.map((p, i) => (
                <FadeUp key={p.id} delay={i * 100}>
                  <div style={{ background: 'white', padding: '24px', borderRadius: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '20px', fontWeight: 800 }}>{p.title} Batch</div>
                      <div style={{ fontSize: '14px', color: '#64748b' }}>{p.subtitle}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '24px', fontWeight: 900, color: '#059669' }}>{p.tags[0]}</div>
                      <div style={{ fontSize: '10px', textTransform: 'uppercase', color: '#94a3b8' }}>Placed</div>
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

export function SeminarsSection({ data }: { data: any[] }) {
  return (
    <section className="section" id="seminars">
      <div className="sec-title" style={{ marginBottom: '20px' }}>Seminars & Workshops</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
        {data.map((s) => (
          <div key={s.id} style={{ background: 'white', padding: '20px', borderRadius: '16px', border: '1px solid #f1f5f9' }}>
             <div style={{ fontWeight: 700, marginBottom: '4px' }}>{s.title}</div>
             <div style={{ fontSize: '12px', color: '#64748b' }}>{s.subtitle}</div>
             <div style={{ marginTop: '12px', fontSize: '11px', color: '#2563eb' }}>
                📅 {s.date ? new Date(s.date).toLocaleDateString() : 'TBA'}
             </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HackathonsSection({ data }: { data: any[] }) {
  return (
    <section className="section" id="hackathons" style={{ background: '#fffbeb', padding: '40px 0' }}>
      <div className="wrap">
        <div className="sec-title">Active Hackathons</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginTop: '20px' }}>
          {data.map(h => (
            <div key={h.id} style={{ background: 'white', padding: '24px', borderRadius: '18px', border: '1px solid #fde68a' }}>
               <div style={{ fontSize: '18px', fontWeight: 800 }}>{h.title}</div>
               <div style={{ color: '#d97706', fontSize: '13px' }}>{h.subtitle}</div>
               <div style={{ marginTop: '10px' }}>
                  {h.tags.map(t => <span key={t} style={{ background: '#fef3c7', padding: '4px 8px', borderRadius: '6px', fontSize: '10px', marginRight: '5px' }}>{t}</span>)}
               </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer style={{ background: "#0c1225", color: "#fff", padding: "40px", textAlign: "center" }}>
      <div style={{ fontSize: "14px" }}>© 2025 StudentHub IT Department</div>
    </footer>
  );
}