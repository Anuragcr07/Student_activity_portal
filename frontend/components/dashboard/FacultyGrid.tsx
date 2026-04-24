"use client";

export function FacultyGrid({ data, loading }: any) {
  return (
    <section>
      <style>{`
        .sec-header { margin-bottom: 40px; display: flex; justify-content: space-between; align-items: flex-end; }
        .sec-header h2 { font-size: 32px; font-weight: 800; color: #0f172a; margin: 0; letter-spacing: -1px; }
        .sec-header p { color: #64748b; margin-top: 4px; }
        
        .fac-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 24px; }
        .faculty-card {
          background: white; border-radius: 24px; padding: 24px;
          border: 1px solid #f1f5f9; transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
        }
        .faculty-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.05), 0 10px 10px -5px rgba(0, 0, 0, 0.02);
          border-color: #e2e8f0;
        }
        .fac-icon {
          width: 56px; height: 56px; border-radius: 16px; 
          background: #eff6ff; color: #2563eb; display: grid; place-items: center;
          font-size: 24px; font-weight: 800; margin-bottom: 20px;
        }
        .faculty-card h3 { font-size: 18px; font-weight: 700; color: #0f172a; margin: 0 0 4px 0; }
        .fac-role { font-size: 13px; font-weight: 600; color: #2563eb; background: #f0f7ff; padding: 4px 10px; border-radius: 6px; display: inline-block; margin-bottom: 12px; }
        .fac-desc { font-size: 13px; color: #64748b; line-height: 1.5; margin-bottom: 20px; }
        .fac-contact { border-top: 1px solid #f1f5f9; padding-top: 16px; display: flex; gap: 12px; }
        .fac-btn { font-size: 12px; font-weight: 700; color: #0f172a; text-decoration: none; cursor: pointer; }
      `}</style>

      <div className="sec-header">
        <div>
          <h2>Core Faculty</h2>
          <p>Learn from industry experts and experienced professors.</p>
        </div>
      </div>

      <div className="fac-grid">
        {loading ? [1,2,3,4].map(i => <div key={i} className="faculty-card" style={{ height: 250, opacity: 0.5, background: '#eee' }} />) : (
          data.map((f: any) => (
            <div key={f.id} className="faculty-card">
              <div className="fac-icon">{f.title[0]}</div>
              <span className="fac-role">{f.subtitle}</span>
              <h3>{f.title}</h3>
              <p className="fac-desc">{f.body}</p>
              <div className="fac-contact">
                <span className="fac-btn">View Profile →</span>
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}