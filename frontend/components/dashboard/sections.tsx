"use client";

export function PlacementsSection({ data }: any) {
  return (
    <section>
      <style>{`
        .place-card {
          background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
          border-radius: 32px; padding: 48px; color: white; display: flex;
          align-items: center; justify-content: space-between;
        }
        .place-list { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; flex: 1; }
        .place-item { background: rgba(255,255,255,0.1); border-radius: 20px; padding: 24px; border: 1px solid rgba(255,255,255,0.1); backdrop-filter: blur(10px); }
        .place-year { font-size: 14px; font-weight: 700; color: #bfdbfe; margin-bottom: 8px; }
        .place-stat { font-size: 32px; font-weight: 800; display: block; margin-bottom: 4px; }
        .place-company { font-size: 13px; font-weight: 600; color: #93c5fd; }
        @media (max-width: 900px) { .place-card { flex-direction: column; padding: 30px; } .place-list { grid-template-columns: 1fr; width: 100%; margin-top: 24px; } }
      `}</style>
      
      <div className="place-card">
        <div style={{ maxWidth: '300px' }}>
          <h2 style={{ fontSize: '32px', fontWeight: 800, margin: '0 0 16px 0' }}>Placement Records</h2>
          <p style={{ color: '#bfdbfe', lineHeight: 1.6 }}>Consistent performance by our students across global tech giants and startups.</p>
        </div>
        
        <div className="place-list">
          {data.map((p: any) => (
            <div key={p.id} className="place-item">
              <div className="place-year">{p.title}</div>
              <span className="place-stat">{p.tags[0]}%</span>
              <div className="place-company">{p.subtitle}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SeminarsSection({ data }: any) {
  return (
    <section>
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '28px', fontWeight: 800 }}>Seminars & Workshops</h2>
        <p style={{ color: '#64748b' }}>Technical sessions and guest lectures by industry experts.</p>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
        {data.map((s: any) => (
          <div key={s.id} style={{ 
            background: 'white', padding: '24px', borderRadius: '20px', border: '1px solid #f1f5f9',
            display: 'flex', gap: '20px', alignItems: 'center', transition: '0.3s'
          }}>
             <div style={{ background: '#f8fafc', padding: '12px', borderRadius: '12px', textAlign: 'center', minWidth: '60px' }}>
                <span style={{ display: 'block', fontSize: '18px', fontWeight: 800, color: '#2563eb' }}>{s.date ? new Date(s.date).getDate() : '21'}</span>
                <span style={{ fontSize: '10px', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>OCT</span>
             </div>
             <div>
                <h4 style={{ margin: '0 0 4px 0', fontSize: '16px', fontWeight: 700 }}>{s.title}</h4>
                <p style={{ margin: 0, fontSize: '13px', color: '#64748b' }}>{s.subtitle}</p>
             </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HackathonsSection({ data }: any) {
  return (
    <section style={{ background: '#fffbeb', margin: '0 -24px', padding: '80px 24px', borderRadius: '48px' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ marginBottom: '40px', textAlign: 'center' }}>
          <span style={{ background: '#fef3c7', color: '#d97706', padding: '6px 12px', borderRadius: '8px', fontSize: '12px', fontWeight: 800 }}>CHALLENGE YOURSELF</span>
          <h2 style={{ fontSize: '32px', fontWeight: 800, marginTop: '12px' }}>Active Hackathons</h2>
        </div>
        
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
          {data.map((h: any) => (
            <div key={h.id} style={{ background: 'white', padding: '32px', borderRadius: '24px', border: '1px solid #fde68a', boxShadow: '0 10px 15px -3px rgba(251, 191, 36, 0.05)' }}>
               <h3 style={{ fontSize: '20px', fontWeight: 800, margin: '0 0 8px 0' }}>{h.title}</h3>
               <p style={{ color: '#d97706', fontSize: '14px', fontWeight: 600, marginBottom: '20px' }}>{h.subtitle}</p>
               <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {h.tags.map((t: any) => (
                    <span key={t} style={{ background: '#fefce8', color: '#854d0e', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', fontWeight: 700 }}>#{t}</span>
                  ))}
               </div>
               {h.formLink ? (
            <a href={h.formLink} target="_blank" rel="noreferrer" style={{ display: 'inline-block', width: '100%', marginTop: '24px', padding: '12px', borderRadius: '12px', background: '#fbbf24', color: '#92400e', fontWeight: 800, textDecoration: 'none', textAlign: 'center' }}>
              Register Now
            </a>
          ) : (
            <button disabled style={{ width: '100%', marginTop: '24px', padding: '12px', borderRadius: '12px', border: 'none', background: '#e2e8f0', color: '#64748b', fontWeight: 800 }}>No Registration Link</button>
          )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer style={{ padding: '60px 0', borderTop: '1px solid #e2e8f0', background: 'white' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ fontSize: '14px', color: '#64748b' }}>
          <strong>StudentHub IT</strong> © 2025. Made with ❤️ for the department.
        </div>
        <div style={{ display: 'flex', gap: '24px' }}>
          <a href="#" style={{ fontSize: '14px', color: '#64748b', textDecoration: 'none' }}>Privacy Policy</a>
          <a href="#" style={{ fontSize: '14px', color: '#64748b', textDecoration: 'none' }}>Support</a>
        </div>
      </div>
    </footer>
  );
}