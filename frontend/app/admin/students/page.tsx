"use client";
import { useEffect, useState, useCallback } from "react";

interface Student {
  id: string;
  email: string;
  role: string;
  isProfileComplete: boolean; 
  createdAt: string;
  profile?: {
    name: string;
    rollNo: string;
    class: string;
    phone: string;
    dob: string;
    gender: string;
    address: string;
    parentName: string;
    parentPhone: string;
    cgpa: number;
    skills: string[];
    linkedin?: string;
    github?: string;
    portfolio?: string;
    achievements?: { title: string; date: string; desc?: string }[];
    certifications?: { name: string; issuer: string; issueDate: string; credentialUrl?: string }[];
    techEvents?: { eventName: string; role: string; position?: string; date: string }[];
    nonTechEvents?: { eventName: string; category?: string; role?: string; date: string }[];
    organizedEvents?: { eventName: string; role: string; participants?: number; date: string }[];
  };
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState<Student | null>(null);
  const [activeTab, setActiveTab] = useState("personal");

  const fetchStudents = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (statusFilter) params.set("onboarding", statusFilter);

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/students?${params}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then(r => r.json())
      .then(data => setStudents(Array.isArray(data) ? data : []))
      .catch(err => console.error("Error fetching students:", err))
      .finally(() => setLoading(false));
  }, [search, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchStudents, 300);
    return () => clearTimeout(timer);
  }, [fetchStudents]);

  const TABS = [
    { id: "personal", label: "Personal" },
    { id: "professional", label: "Academic" },
    { id: "achievements", label: `Awards (${selected?.profile?.achievements?.length ?? 0})` },
    { id: "certifications", label: `Certs (${selected?.profile?.certifications?.length ?? 0})` },
    { id: "events", label: "Events" },
  ];

  return (
    <>
      <style>{`
        .filters { display: flex; gap: 10px; margin-bottom: 24px; flex-wrap: wrap; }
        .search-input { flex: 1; min-width: 200px; padding: 10px 16px; border: 1.5px solid #e2e8f0; border-radius: 12px; font-size: 13px; outline: none; }
        .filter-select { padding: 10px 14px; border: 1.5px solid #e2e8f0; border-radius: 12px; font-size: 13px; cursor: pointer; background: #fff; }
        
        .table-wrap { background: #fff; border-radius: 18px; border: 1px solid #f1f5f9; overflow: hidden; }
        .s-table { width: 100%; border-collapse: collapse; }
        .s-table th { padding: 12px 16px; font-size: 11px; font-weight: 700; text-transform: uppercase; color: #94a3b8; text-align: left; background: #f8fafc; border-bottom: 1px solid #f1f5f9; }
        .s-table td { padding: 14px 16px; font-size: 13px; border-bottom: 1px solid #f8fafc; vertical-align: middle; }
        .s-table tbody tr { cursor: pointer; transition: background .15s; }
        .s-table tbody tr:hover { background: #f8fafc; }

        .stu-av { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg,#2563eb,#0891b2); display: grid; place-items: center; font-size: 11px; font-weight: 700; color: #fff; }
        .badge { padding: 3px 8px; border-radius: 6px; font-size: 10px; font-weight: 700; text-transform: uppercase; }
        .badge.done { background: #dcfce7; color: #166534; }
        .badge.pending { background: #fef3c7; color: #92400e; }

        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 200; display: flex; align-items: flex-start; justify-content: flex-end; backdrop-filter: blur(4px); }
        .detail-panel { width: 550px; height: 100vh; background: #fff; overflow-y: auto; box-shadow: -8px 0 40px rgba(0,0,0,0.12); animation: slideLeft 0.3s ease; }
        @keyframes slideLeft { from { transform: translateX(100%); } to { transform: translateX(0); } }
        
        .dp-hero { padding: 24px; background: #0f172a; color: #fff; display: flex; align-items: center; gap: 16px; }
        .dp-tabs { display: flex; gap: 4px; padding: 16px 24px 0; border-bottom: 1px solid #f1f5f9; position: sticky; top: 0; background: #fff; z-index: 10; }
        .dp-tab { padding: 10px 16px; font-size: 12px; font-weight: 600; cursor: pointer; border: none; background: none; color: #64748b; border-bottom: 2px solid transparent; }
        .dp-tab.active { color: #2563eb; border-bottom-color: #2563eb; }
        .dp-body { padding: 24px; }

        .info-row { margin-bottom: 18px; }
        .info-label { font-size: 10px; font-weight: 700; color: #94a3b8; text-transform: uppercase; margin-bottom: 4px; display: block; }
        .info-val { font-size: 14px; color: #0f172a; font-weight: 500; }
        
        .skill-pill { padding: 4px 10px; border-radius: 6px; background: #eff6ff; color: #1d4ed8; font-size: 11px; font-weight: 600; margin-right: 6px; margin-bottom: 6px; display: inline-block; }
        .item-card { background: #f8fafc; border-radius: 12px; padding: 16px; margin-bottom: 12px; border: 1px solid #f1f5f9; position: relative; }
        
        .btn-view-pdf { display: inline-flex; align-items: center; gap: 6px; padding: 8px 14px; border-radius: 8px; background: #2563eb; color: #fff; font-size: 12px; font-weight: 700; text-decoration: none; transition: 0.2s; }
        .btn-view-pdf:hover { background: #1d4ed8; transform: translateY(-1px); }
        .empty-file { font-size: 11px; color: #94a3b8; font-style: italic; }
      `}</style>

      {/* Filters */}
      <div className="filters">
        <input className="search-input" placeholder="🔍 Search name, email, roll number..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All Status</option>
          <option value="true">Profile Complete</option>
          <option value="false">Pending Onboarding</option>
        </select>
      </div>

      <div className="table-wrap">
        <table className="s-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Roll No</th>
              <th>Class</th>
              <th>CGPA</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{textAlign:'center', padding:'40px'}}>Loading Students...</td></tr>
            ) : students.length === 0 ? (
              <tr><td colSpan={5} style={{textAlign:'center', padding:'40px'}}>No students found</td></tr>
            ) : (
              students.map(s => (
                <tr key={s.id} onClick={() => { setSelected(s); setActiveTab("personal"); }}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div className="stu-av">{(s.profile?.name || s.email)[0].toUpperCase()}</div>
                      <div>
                        <div style={{fontWeight: 700}}>{s.profile?.name || "New Student"}</div>
                        <div style={{fontSize: '11px', color: '#94a3b8'}}>{s.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>{s.profile?.rollNo || "—"}</td>
                  <td>{s.profile?.class || "—"}</td>
                  <td style={{fontWeight: 700}}>{s.profile?.cgpa || "—"}</td>
                  <td>
                    <span className={`badge ${s.isProfileComplete ? "done" : "pending"}`}>
                      {s.isProfileComplete ? "Complete" : "Pending"}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Detail Panel */}
      {selected && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setSelected(null)}>
          <div className="detail-panel">
            <div className="dp-hero">
              <div className="stu-av" style={{width: 48, height: 48, fontSize: 18}}>{(selected.profile?.name || selected.email)[0].toUpperCase()}</div>
              <div>
                <div style={{fontSize: 20, fontWeight: 800}}>{selected.profile?.name || "Registration Pending"}</div>
                <div style={{fontSize: 13, color: '#94a3b8'}}>{selected.email}</div>
              </div>
              <button onClick={() => setSelected(null)} style={{marginLeft: 'auto', background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', width: '32px', height: '32px', borderRadius: '8px', cursor: 'pointer'}}>✕</button>
            </div>

            <div className="dp-tabs">
              {TABS.map(t => (
                <button key={t.id} className={`dp-tab ${activeTab === t.id ? 'active' : ''}`} onClick={() => setActiveTab(t.id)}>{t.label}</button>
              ))}
            </div>

            <div className="dp-body">
              {/* Personal Tab */}
              {activeTab === "personal" && (
                <>
                  <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px'}}>
                    <InfoBox label="Full Name" val={selected.profile?.name || "—"} />
                    <InfoBox label="Roll Number" val={selected.profile?.rollNo || "—"} />
                    <InfoBox label="Class" val={selected.profile?.class || "—"} />
                    <InfoBox label="Phone" val={selected.profile?.phone || "—"} />
                    <InfoBox label="DOB" val={selected.profile?.dob ? new Date(selected.profile.dob).toLocaleDateString() : "—"} />
                    <InfoBox label="Gender" val={selected.profile?.gender || "—"} />
                  </div>
                  <InfoBox label="Address" val={selected.profile?.address || "—"} />
                  <div style={{height: '1px', background: '#f1f5f9', margin: '20px 0'}} />
                  <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px'}}>
                    <InfoBox label="Parent Name" val={selected.profile?.parentName || "—"} />
                    <InfoBox label="Parent Phone" val={selected.profile?.parentPhone || "—"} />
                  </div>
                </>
              )}

              {/* Professional Tab */}
              {activeTab === "professional" && (
                <>
                  <InfoBox label="Current CGPA" val={selected.profile?.cgpa?.toString() || "—"} />
                  <div className="info-row">
                    <span className="info-label">Technical Skills</span>
                    <div>
                      {selected.profile?.skills?.map(sk => <span key={sk} className="skill-pill">{sk}</span>) || "—"}
                    </div>
                  </div>
                  <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'16px', marginTop: '20px'}}>
                    <InfoBox label="LinkedIn" val={selected.profile?.linkedin || "—"} isLink />
                    <InfoBox label="GitHub" val={selected.profile?.github || "—"} isLink />
                    <InfoBox label="Portfolio" val={selected.profile?.portfolio || "—"} isLink />
                  </div>
                </>
              )}

              {/* Achievements Tab */}
              {activeTab === "achievements" && (
                selected.profile?.achievements?.length ? (
                  selected.profile.achievements.map((a, i) => (
                    <div key={i} className="item-card">
                      <div style={{fontWeight: 700, fontSize: '14px'}}>{a.title}</div>
                      <div style={{fontSize: '13px', color: '#475569', margin: '6px 0'}}>{a.desc}</div>
                      <div style={{fontSize: '11px', color: '#94a3b8'}}>📅 {new Date(a.date).toLocaleDateString()}</div>
                    </div>
                  ))
                ) : <div style={{textAlign:'center', color:'#94a3b8', padding:'40px'}}>No records found</div>
              )}

              {/* Certifications Tab - PDF VIEW LOGIC HERE */}
              {activeTab === "certifications" && (
                selected.profile?.certifications?.length ? (
                  selected.profile.certifications.map((c, i) => (
                    <div key={i} className="item-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{fontWeight: 700, color: '#0f172a'}}>{c.name}</div>
                        <div style={{fontSize: '12px', color: '#64748b'}}>{c.issuer}</div>
                        <div style={{fontSize: '11px', color: '#94a3b8', marginTop: '4px'}}>📅 {new Date(c.issueDate).toLocaleDateString()}</div>
                      </div>
                      
                      <div>
                        {c.credentialUrl ? (
                          <a 
                            href={c.credentialUrl} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="btn-view-pdf"
                          >
                            View PDF ↗
                          </a>
                        ) : (
                          <span className="empty-file">No certificate uploaded</span>
                        )}
                      </div>
                    </div>
                  ))
                ) : <div style={{textAlign:'center', color:'#94a3b8', padding:'40px'}}>No certifications recorded</div>
              )}

              {/* Events Tab */}
              {activeTab === "events" && (
                <div style={{display:'flex', flexDirection:'column', gap:'24px'}}>
                   {selected.profile?.techEvents?.length ? (
                     <div>
                       <span className="info-label" style={{marginBottom: '10px'}}>⚡ Tech Participation</span>
                       {selected.profile.techEvents.map((e, i) => (
                         <div key={i} className="item-card">
                           <div style={{fontWeight: 700}}>{e.eventName}</div>
                           <div style={{fontSize: '12px', color: '#475569'}}>{e.role} {e.position && `• ${e.position}`}</div>
                         </div>
                       ))}
                     </div>
                   ) : null}
                   
                   {selected.profile?.organizedEvents?.length ? (
                     <div>
                       <span className="info-label" style={{marginBottom: '10px'}}>🗂️ Organized Events</span>
                       {selected.profile.organizedEvents.map((e, i) => (
                         <div key={i} className="item-card">
                           <div style={{fontWeight: 700}}>{e.eventName}</div>
                           <div style={{fontSize: '12px', color: '#475569'}}>{e.role} {e.participants && `• ${e.participants} Participants`}</div>
                         </div>
                       ))}
                     </div>
                   ) : null}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function InfoBox({ label, val, isLink }: { label: string; val: string; isLink?: boolean }) {
  return (
    <div className="info-row">
      <span className="info-label">{label}</span>
      {isLink && val && val !== "—" ? (
        <a 
          href={val.startsWith('http') ? val : `https://${val}`} 
          target="_blank" 
          rel="noreferrer" 
          style={{color:'#2563eb', fontSize:'13px', fontWeight:600, textDecoration:'none'}}
        >
          {val.length > 30 ? 'Visit Link ↗' : val + ' ↗'}
        </a>
      ) : (
        <span className="info-val">{val}</span>
      )}
    </div>
  );
}