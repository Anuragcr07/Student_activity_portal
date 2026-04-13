"use client";
import { useEffect, useState, useCallback } from "react";

interface Student {
  id: string; name: string; email: string; class: string; rollNo?: string;
  phone?: string; onboardingDone: boolean; createdAt: string;
  professional?: { cgpa?: number; skills?: string[]; linkedin?: string; github?: string };
  achievements?: { title: string; date?: string }[];
  certifications?: { name: string; issuer?: string }[];
  techEvents?: { eventName: string; role?: string; position?: string }[];
  nonTechEvents?: { eventName: string; category?: string }[];
  organizedEvents?: { eventName: string; role?: string }[];
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [cgpaFilter, setCgpaFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState<Student | null>(null);
  const [activeTab, setActiveTab] = useState("personal");

  const fetchStudents = useCallback(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (classFilter) params.set("class", classFilter);
    if (cgpaFilter) params.set("cgpaMin", cgpaFilter);
    if (statusFilter) params.set("onboarding", statusFilter);

    fetch(`${process.env.NEXT_PUBLIC_API_URL}/students?${params}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
    })
      .then(r => r.json())
      .then(setStudents)
      .finally(() => setLoading(false));
  }, [search, classFilter, cgpaFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchStudents, 300);
    return () => clearTimeout(timer);
  }, [fetchStudents]);

  const TABS = [
    { id: "personal", label: "Personal" },
    { id: "professional", label: "Professional" },
    { id: "achievements", label: `Achievements (${selected?.achievements?.length ?? 0})` },
    { id: "certifications", label: `Certifications (${selected?.certifications?.length ?? 0})` },
    { id: "events", label: `Events (${(selected?.techEvents?.length ?? 0) + (selected?.nonTechEvents?.length ?? 0) + (selected?.organizedEvents?.length ?? 0)})` },
  ];

  return (
    <>
      <style>{`
        /* Filters */
        .filters { display: flex; gap: 10px; margin-bottom: 24px; flex-wrap: wrap; }
        .search-input { flex: 1; min-width: 200px; padding: 10px 16px; border: 1.5px solid #e2e8f0; border-radius: 12px; font-size: 13px; font-family: 'Sora',sans-serif; outline: none; background: #fff; transition: border-color .15s; }
        .search-input:focus { border-color: #2563eb; }
        .filter-select { padding: 10px 14px; border: 1.5px solid #e2e8f0; border-radius: 12px; font-size: 13px; font-family: 'Sora',sans-serif; background: #fff; outline: none; color: #475569; cursor: pointer; }
        .filter-clear { padding: 10px 16px; border-radius: 12px; border: 1.5px solid #fca5a5; background: #fff; color: #dc2626; font-size: 12px; font-weight: 600; font-family: 'Sora',sans-serif; cursor: pointer; }
        .count-label { font-size: 13px; color: #64748b; margin-bottom: 16px; }
        .count-label strong { color: #0f172a; }

        /* Table */
        .table-wrap { background: #fff; border-radius: 18px; border: 1px solid #f1f5f9; overflow: hidden; }
        .s-table { width: 100%; border-collapse: collapse; }
        .s-table th { padding: 12px 16px; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; color: #94a3b8; text-align: left; border-bottom: 1px solid #f1f5f9; background: #f8fafc; }
        .s-table td { padding: 14px 16px; font-size: 13px; border-bottom: 1px solid #f8fafc; vertical-align: middle; }
        .s-table tr:last-child td { border-bottom: none; }
        .s-table tbody tr { cursor: pointer; transition: background .15s; }
        .s-table tbody tr:hover { background: #f8fafc; }

        .student-name-cell { display: flex; align-items: center; gap: 10px; }
        .stu-av { width: 32px; height: 32px; border-radius: 50%; background: linear-gradient(135deg,#2563eb,#0891b2); display: grid; place-items: center; font-size: 11px; font-weight: 700; color: #fff; font-family: 'DM Mono',monospace; flex-shrink: 0; }
        .stu-name { font-weight: 600; color: #0f172a; }
        .stu-email { font-size: 11px; color: #94a3b8; }

        .badge { padding: 3px 8px; border-radius: 6px; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; display: inline-block; }
        .badge.done { background: #dcfce7; color: #166534; }
        .badge.pending { background: #fef3c7; color: #92400e; }
        .badge.class { background: #eff6ff; color: #1d4ed8; font-family: 'DM Mono',monospace; }
        .cgpa-val { font-family: 'DM Mono',monospace; font-weight: 700; }

        /* Modal */
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 200; display: flex; align-items: flex-start; justify-content: flex-end; backdrop-filter: blur(4px); }
        .detail-panel {
          width: 520px; height: 100vh; background: #fff; overflow-y: auto;
          box-shadow: -8px 0 40px rgba(0,0,0,0.12);
          animation: slideIn .25s ease;
        }
        @keyframes slideIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
        .dp-header { padding: 24px; border-bottom: 1px solid #f1f5f9; display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; background: #fff; z-index: 10; }
        .dp-close { width: 32px; height: 32px; border-radius: 8px; border: 1px solid #e2e8f0; background: #fff; cursor: pointer; font-size: 16px; display: grid; place-items: center; }
        .dp-hero { padding: 24px; background: linear-gradient(135deg,#0f172a,#1e3a5f); display: flex; align-items: center; gap: 16px; }
        .dp-av { width: 52px; height: 52px; border-radius: 50%; background: linear-gradient(135deg,#2563eb,#0891b2); display: grid; place-items: center; font-size: 18px; font-weight: 700; color: #fff; font-family: 'DM Mono',monospace; border: 3px solid rgba(255,255,255,0.2); flex-shrink: 0; }
        .dp-name { font-size: 18px; font-weight: 800; color: #fff; }
        .dp-email { font-size: 12px; color: #94a3b8; }
        .dp-meta-pill { padding: 4px 10px; border-radius: 6px; font-size: 10px; font-weight: 700; margin-top: 8px; display: inline-block; }

        .dp-tabs { display: flex; gap: 4px; padding: 16px 24px 0; border-bottom: 1px solid #f1f5f9; overflow-x: auto; }
        .dp-tab { padding: 8px 14px; border-radius: 8px 8px 0 0; font-size: 12px; font-weight: 600; cursor: pointer; border: none; background: none; color: #64748b; white-space: nowrap; transition: all .15s; border-bottom: 2px solid transparent; }
        .dp-tab.active { color: #2563eb; border-bottom-color: #2563eb; }
        .dp-body { padding: 24px; }

        .info-row { display: flex; align-items: flex-start; gap: 8px; margin-bottom: 14px; font-size: 13px; }
        .info-label { color: #94a3b8; font-weight: 600; width: 120px; flex-shrink: 0; }
        .info-val { color: #0f172a; font-weight: 500; word-break: break-word; }
        .info-link { color: #2563eb; text-decoration: none; }
        .info-link:hover { text-decoration: underline; }

        .skill-pills { display: flex; flex-wrap: wrap; gap: 6px; }
        .skill-pill { padding: 4px 10px; border-radius: 6px; background: #eff6ff; color: #1d4ed8; font-size: 11px; font-weight: 600; }

        .item-card { background: #f8fafc; border-radius: 12px; padding: 14px; margin-bottom: 10px; border: 1px solid #f1f5f9; }
        .item-title { font-size: 13px; font-weight: 700; color: #0f172a; margin-bottom: 4px; }
        .item-meta { font-size: 11px; color: #64748b; display: flex; flex-wrap: wrap; gap: 8px; }
        .item-tag { padding: 2px 8px; border-radius: 4px; font-size: 10px; font-weight: 700; text-transform: uppercase; }

        .empty-tab { text-align: center; padding: 32px; color: #94a3b8; font-size: 13px; }

        @media (max-width: 768px) { .detail-panel { width: 100%; } }
      `}</style>

      {/* Filters */}
      <div className="filters">
        <input className="search-input" placeholder="🔍  Search by name, email, or roll number…" value={search} onChange={e => setSearch(e.target.value)} />
        <select className="filter-select" value={classFilter} onChange={e => setClassFilter(e.target.value)}>
          <option value="">All classes</option>
          {["FY-IT", "SY-IT", "TE-IT", "BE-IT"].map(c => <option key={c}>{c}</option>)}
        </select>
        <select className="filter-select" value={cgpaFilter} onChange={e => setCgpaFilter(e.target.value)}>
          <option value="">Any CGPA</option>
          <option value="9">9+ CGPA</option>
          <option value="8">8+ CGPA</option>
          <option value="7">7+ CGPA</option>
          <option value="6">6+ CGPA</option>
        </select>
        <select className="filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All status</option>
          <option value="true">Profile complete</option>
          <option value="false">Pending onboarding</option>
        </select>
        {(search || classFilter || cgpaFilter || statusFilter) && (
          <button className="filter-clear" onClick={() => { setSearch(""); setClassFilter(""); setCgpaFilter(""); setStatusFilter(""); }}>
            Clear filters
          </button>
        )}
      </div>

      <div className="count-label">Showing <strong>{students.length}</strong> students</div>

      <div className="table-wrap">
        <table className="s-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Roll No</th>
              <th>Class</th>
              <th>CGPA</th>
              <th>Skills</th>
              <th>Profile</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              [...Array(6)].map((_, i) => (
                <tr key={i}><td colSpan={6}><div style={{ height: 20, background: "#f1f5f9", borderRadius: 4, margin: "4px 0" }} /></td></tr>
              ))
            ) : students.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: "center", padding: 48, color: "#94a3b8" }}>No students found</td></tr>
            ) : (
              students.map(s => (
                <tr key={s.id} onClick={() => { setSelected(s); setActiveTab("personal"); }}>
                  <td>
                    <div className="student-name-cell">
                      <div className="stu-av">{s.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}</div>
                      <div>
                        <div className="stu-name">{s.name}</div>
                        <div className="stu-email">{s.email}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontFamily: "'DM Mono',monospace", fontSize: 12 }}>{s.rollNo || "—"}</td>
                  <td><span className="badge class">{s.class}</span></td>
                  <td>
                    {s.professional?.cgpa != null ? (
                      <span className="cgpa-val" style={{ color: s.professional.cgpa >= 8 ? "#059669" : s.professional.cgpa >= 6 ? "#d97706" : "#64748b" }}>
                        {s.professional.cgpa}
                      </span>
                    ) : "—"}
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                      {s.professional?.skills?.slice(0, 2).map(sk => <span key={sk} className="skill-pill">{sk}</span>)}
                      {(s.professional?.skills?.length ?? 0) > 2 && <span className="skill-pill">+{(s.professional?.skills?.length ?? 0) - 2}</span>}
                    </div>
                  </td>
                  <td><span className={`badge ${s.onboardingDone ? "done" : "pending"}`}>{s.onboardingDone ? "Complete" : "Pending"}</span></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Detail slide-in panel */}
      {selected && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setSelected(null)}>
          <div className="detail-panel">
            <div className="dp-header">
              <div style={{ fontSize: 15, fontWeight: 700 }}>Student Profile</div>
              <button className="dp-close" onClick={() => setSelected(null)}>✕</button>
            </div>

            <div className="dp-hero">
              <div className="dp-av">{selected.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}</div>
              <div>
                <div className="dp-name">{selected.name}</div>
                <div className="dp-email">{selected.email}</div>
                <span className="dp-meta-pill" style={{ background: selected.onboardingDone ? "#dcfce7" : "#fef3c7", color: "#166534" }}>
                  {selected.onboardingDone ? "✓ Profile Complete" : "⏳ Pending"}
                </span>
              </div>
            </div>

            <div className="dp-tabs">
              {TABS.map(t => (
                <button key={t.id} className={`dp-tab${activeTab === t.id ? " active" : ""}`} onClick={() => setActiveTab(t.id)}>
                  {t.label}
                </button>
              ))}
            </div>

            <div className="dp-body">
              {activeTab === "personal" && (
                <>
                  <InfoRow label="Full Name" val={selected.name} />
                  <InfoRow label="Email" val={selected.email} />
                  <InfoRow label="Roll Number" val={selected.rollNo || "—"} />
                  <InfoRow label="Class / Year" val={selected.class} />
                  <InfoRow label="Phone" val={selected.phone || "—"} />
                  <InfoRow label="Registered" val={new Date(selected.createdAt).toLocaleDateString("en-IN")} />
                </>
              )}

              {activeTab === "professional" && (
                <>
                  <InfoRow label="CGPA" val={selected.professional?.cgpa != null ? String(selected.professional.cgpa) : "—"} mono />
                  <InfoRow label="LinkedIn" val={selected.professional?.linkedin || "—"} link={selected.professional?.linkedin} />
                  <InfoRow label="GitHub" val={selected.professional?.github || "—"} link={selected.professional?.github} />
                  <div className="info-row">
                    <span className="info-label">Skills</span>
                    <div className="skill-pills">
                      {selected.professional?.skills?.length
                        ? selected.professional.skills.map(sk => <span key={sk} className="skill-pill">{sk}</span>)
                        : <span className="info-val">—</span>}
                    </div>
                  </div>
                </>
              )}

              {activeTab === "achievements" && (
                selected.achievements?.length ? (
                  selected.achievements.map((a, i) => (
                    <div key={i} className="item-card">
                      <div className="item-title">{a.title}</div>
                      {a.date && <div className="item-meta">📅 {new Date(a.date).toLocaleDateString("en-IN")}</div>}
                    </div>
                  ))
                ) : <div className="empty-tab">No achievements recorded</div>
              )}

              {activeTab === "certifications" && (
                selected.certifications?.length ? (
                  selected.certifications.map((c, i) => (
                    <div key={i} className="item-card">
                      <div className="item-title">{c.name}</div>
                      <div className="item-meta">{c.issuer}</div>
                    </div>
                  ))
                ) : <div className="empty-tab">No certifications recorded</div>
              )}

              {activeTab === "events" && (
                <>
                  {selected.techEvents?.length ? (
                    <>
                      <div style={{ fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Tech Events</div>
                      {selected.techEvents.map((e, i) => (
                        <div key={i} className="item-card">
                          <div className="item-title">{e.eventName}</div>
                          <div className="item-meta">
                            <span className="item-tag" style={{ background: e.role === "winner" ? "#dcfce7" : "#eff6ff", color: e.role === "winner" ? "#166534" : "#1d4ed8" }}>{e.role}</span>
                            {e.position && <span>{e.position}</span>}
                          </div>
                        </div>
                      ))}
                    </>
                  ) : null}
                  {selected.nonTechEvents?.length ? (
                    <>
                      <div style={{ fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: 1, margin: "16px 0 10px" }}>Non-Tech Events</div>
                      {selected.nonTechEvents.map((e, i) => (
                        <div key={i} className="item-card">
                          <div className="item-title">{e.eventName}</div>
                          {e.category && <div className="item-meta">{e.category}</div>}
                        </div>
                      ))}
                    </>
                  ) : null}
                  {selected.organizedEvents?.length ? (
                    <>
                      <div style={{ fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: 1, margin: "16px 0 10px" }}>Organized Events</div>
                      {selected.organizedEvents.map((e, i) => (
                        <div key={i} className="item-card">
                          <div className="item-title">{e.eventName}</div>
                          <div className="item-meta">{e.role}</div>
                        </div>
                      ))}
                    </>
                  ) : null}
                  {!selected.techEvents?.length && !selected.nonTechEvents?.length && !selected.organizedEvents?.length && (
                    <div className="empty-tab">No events recorded</div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function InfoRow({ label, val, link, mono }: { label: string; val: string; link?: string; mono?: boolean }) {
  return (
    <div className="info-row">
      <span className="info-label">{label}</span>
      {link ? (
        <a href={link} target="_blank" rel="noopener noreferrer" className="info-link">{val}</a>
      ) : (
        <span className="info-val" style={mono ? { fontFamily: "'DM Mono',monospace" } : {}}>{val}</span>
      )}
    </div>
  );
}
