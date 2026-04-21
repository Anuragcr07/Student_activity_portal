"use client";
import { useState } from "react";

interface ReportFilter {
  id: string;
  label: string;
  description: string;
  icon: string;
  color: string;
  fields: FilterField[];
}

interface FilterField {
  key: string;
  label: string;
  type: "text" | "number" | "select" | "checkbox";
  options?: string[];
  placeholder?: string;
}

const REPORT_PRESETS: ReportFilter[] = [
  {
    id: "cgpa",
    label: "CGPA Filter",
    description: "Students above a certain CGPA threshold",
    icon: "📊",
    color: "#2563eb",
    fields: [
      { key: "cgpaMin", label: "Minimum CGPA", type: "number", placeholder: "e.g. 7.5" },
      { key: "cgpaMax", label: "Maximum CGPA (optional)", type: "number", placeholder: "e.g. 10" },
      { key: "class", label: "Class (optional)", type: "select", options: ["", "FY-IT", "SY-IT", "TE-IT", "BE-IT"] },
    ],
  },
  {
    id: "hackathon",
    label: "Hackathon Winners",
    description: "Students who won a hackathon",
    icon: "🏆",
    color: "#d97706",
    fields: [
      { key: "hackathonRole", label: "Role", type: "select", options: ["winner", "runner-up", "finalist", "participant"] },
      { key: "class", label: "Class (optional)", type: "select", options: ["", "FY-IT", "SY-IT", "TE-IT", "BE-IT"] },
    ],
  },
  {
    id: "skill",
    label: "Skill / Technology",
    description: "Students who know a specific technology or skill",
    icon: "💡",
    color: "#7c3aed",
    fields: [
      { key: "skill", label: "Skill / Language", type: "text", placeholder: "e.g. Python, React, AWS" },
      { key: "class", label: "Class (optional)", type: "select", options: ["", "FY-IT", "SY-IT", "TE-IT", "BE-IT"] },
    ],
  },
  {
    id: "certification",
    label: "Certification",
    description: "Students who completed a specific certification",
    icon: "🏅",
    color: "#0891b2",
    fields: [
      { key: "certName", label: "Certification keyword", type: "text", placeholder: "e.g. AWS, Google, Python" },
    ],
  },
  {
    id: "event",
    label: "Event Participation",
    description: "Students who participated in a specific event",
    icon: "⚡",
    color: "#059669",
    fields: [
      { key: "eventName", label: "Event name keyword", type: "text", placeholder: "e.g. HackIT, Symposium" },
      { key: "eventType", label: "Event type", type: "select", options: ["tech", "nonTech", "organized", "any"] },
    ],
  },
  {
    id: "class",
    label: "Full Class Report",
    description: "All students from a specific class/year",
    icon: "📋",
    color: "#475569",
    fields: [
      { key: "class", label: "Class", type: "select", options: ["FY-IT", "SY-IT", "TE-IT", "BE-IT"] },
      { key: "onboardingDone", label: "Profile complete only", type: "checkbox" },
    ],
  },
  {
    id: "custom",
    label: "Custom / Combined",
    description: "Combine multiple filters for a tailored report",
    icon: "🛠",
    color: "#dc2626",
    fields: [
      { key: "class", label: "Class", type: "select", options: ["", "FY-IT", "SY-IT", "TE-IT", "BE-IT"] },
      { key: "cgpaMin", label: "Min CGPA", type: "number", placeholder: "e.g. 7" },
      { key: "skill", label: "Skill keyword", type: "text", placeholder: "e.g. Python" },
      { key: "hackathonWinner", label: "Hackathon winners only", type: "checkbox" },
      { key: "hasCertification", label: "Has certification", type: "checkbox" },
      { key: "hasAchievement", label: "Has achievement", type: "checkbox" },
    ],
  },
];

export default function ReportsPage() {
  const [selectedPreset, setSelectedPreset] = useState<ReportFilter | null>(null);
  const [values, setValues] = useState<Record<string, string | boolean>>({});
  const [reportTitle, setReportTitle] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<{ count: number; sample: string[] } | null>(null);
  const [previewing, setPreviewing] = useState(false);

  const selectPreset = (p: ReportFilter) => {
    setSelectedPreset(p);
    setValues({});
    setPreview(null);
    setError("");
    setReportTitle(`${p.label} Report — ${new Date().toLocaleDateString("en-IN")}`);
  };

  const setValue = (key: string, val: string | boolean) => {
    setValues(v => ({ ...v, [key]: val }));
    setPreview(null);
  };

  const buildFilters = () => {
    const filters: Record<string, any> = {};
    if (!selectedPreset) return filters;
    selectedPreset.fields.forEach(f => {
      const v = values[f.key];
      if (v !== undefined && v !== "" && v !== false) filters[f.key] = v;
    });
    return filters;
  };

  const previewReport = async () => {
    setPreviewing(true); setError("");
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reports/preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
        body: JSON.stringify({ reportType: selectedPreset!.id, filters: buildFilters() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setPreview(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setPreviewing(false);
    }
  };

  // Inside your generate function in ReportsPage.tsx:
const generate = async () => {
  if (!selectedPreset) return;
  setGenerating(true); 
  setError("");
  
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/reports/generate`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json", 
        Authorization: `Bearer ${localStorage.getItem("token")}` 
      },
      body: JSON.stringify({ 
        title: reportTitle, 
        reportType: selectedPreset.id, // CRITICAL: Tells backend which switch case to use
        filters: buildFilters() 
      }),
    });

    if (!res.ok) {
      const d = await res.json();
      throw new Error(d.message || "Failed to generate report");
    }

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${reportTitle.replace(/\s+/g, "_")}.pdf`; 
    a.click();
    URL.revokeObjectURL(url);

  } catch (e: any) {
    setError(e.message);
  } finally {
    setGenerating(false);
  }
};
  return (
    <>
      <style>{`
        .reports-layout { display: grid; grid-template-columns: 340px 1fr; gap: 24px; align-items: start; }
        .preset-list { display: flex; flex-direction: column; gap: 10px; }
        .preset-card { background: #fff; border-radius: 14px; padding: 16px; border: 1.5px solid #f1f5f9; cursor: pointer; transition: all .2s; display: flex; align-items: center; gap: 12px; }
        .preset-card:hover { border-color: #bfdbfe; box-shadow: 0 4px 12px rgba(37,99,235,0.08); }
        .preset-card.active { border-color: #2563eb; background: #eff6ff; }
        .preset-icon { width: 40px; height: 40px; border-radius: 10px; display: grid; place-items: center; font-size: 18px; flex-shrink: 0; }
        .preset-label { font-size: 13px; font-weight: 700; color: #0f172a; }
        .preset-desc { font-size: 11px; color: #64748b; margin-top: 2px; }

        .config-panel { background: #fff; border-radius: 18px; padding: 28px; border: 1px solid #f1f5f9; }
        .config-empty { text-align: center; padding: 64px 24px; color: #94a3b8; }
        .config-title { font-size: 18px; font-weight: 800; margin-bottom: 4px; display: flex; align-items: center; gap: 10px; }
        .config-sub { font-size: 13px; color: #64748b; margin-bottom: 28px; }

        .field-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .form-field { display: flex; flex-direction: column; gap: 6px; }
        .form-label { font-size: 12px; font-weight: 700; color: #374151; }
        .form-input, .form-select { padding: 10px 14px; border: 1.5px solid #e2e8f0; border-radius: 10px; font-size: 13px; font-family: 'Sora',sans-serif; outline: none; transition: border-color .15s; background: #fff; }
        .form-input:focus, .form-select:focus { border-color: #2563eb; }
        .check-row { display: flex; align-items: center; gap: 8px; cursor: pointer; padding: 10px 0; }
        .check-row input { width: 16px; height: 16px; accent-color: #2563eb; cursor: pointer; }
        .check-label { font-size: 13px; color: #475569; font-weight: 500; }

        .title-row { margin-top: 20px; }
        .title-input { width: 100%; padding: 11px 14px; border: 1.5px solid #e2e8f0; border-radius: 10px; font-size: 13px; font-family: 'Sora',sans-serif; outline: none; transition: border-color .15s; }
        .title-input:focus { border-color: #2563eb; }

        .preview-box { margin-top: 20px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 12px; padding: 16px; }
        .preview-count { font-size: 15px; font-weight: 700; color: #166534; margin-bottom: 8px; }
        .preview-names { font-size: 12px; color: #15803d; }

        .action-row { display: flex; gap: 10px; margin-top: 24px; }
        .btn-preview { padding: 12px 24px; border-radius: 12px; border: 1.5px solid #bfdbfe; background: #eff6ff; color: #2563eb; font-size: 13px; font-weight: 700; font-family: 'Sora',sans-serif; cursor: pointer; transition: all .2s; }
        .btn-preview:hover { background: #dbeafe; }
        .btn-generate { flex: 1; padding: 12px 28px; border-radius: 12px; border: none; background: linear-gradient(135deg,#2563eb,#0891b2); color: #fff; font-size: 14px; font-weight: 700; font-family: 'Sora',sans-serif; cursor: pointer; transition: all .2s; box-shadow: 0 4px 16px rgba(37,99,235,0.25); display: flex; align-items: center; justify-content: center; gap: 8px; }
        .btn-generate:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(37,99,235,0.3); }
        .btn-generate:disabled { opacity: 0.7; cursor: not-allowed; }

        .err-box { background: #fef2f2; border: 1px solid #fecaca; border-radius: 10px; padding: 12px 16px; font-size: 13px; color: #dc2626; font-weight: 600; margin-top: 16px; }

        @media (max-width: 900px) { .reports-layout { grid-template-columns: 1fr; } .field-grid { grid-template-columns: 1fr; } }
      `}</style>

      <div className="reports-layout">
        {/* Left: preset picker */}
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>Choose Report Type</div>
          <div className="preset-list">
            {REPORT_PRESETS.map(p => (
              <div key={p.id} className={`preset-card${selectedPreset?.id === p.id ? " active" : ""}`} onClick={() => selectPreset(p)}>
                <div className="preset-icon" style={{ background: `${p.color}15` }}>{p.icon}</div>
                <div>
                  <div className="preset-label">{p.label}</div>
                  <div className="preset-desc">{p.description}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: config */}
        <div className="config-panel">
          {!selectedPreset ? (
            <div className="config-empty">
              <div style={{ fontSize: 40, marginBottom: 12 }}>📄</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: "#475569" }}>Select a report type to get started</div>
              <div style={{ fontSize: 13, marginTop: 4 }}>Choose from the presets on the left</div>
            </div>
          ) : (
            <>
              <div className="config-title">
                <span style={{ fontSize: 24 }}>{selectedPreset.icon}</span>
                {selectedPreset.label}
              </div>
              <div className="config-sub">{selectedPreset.description}</div>

              <div className="field-grid">
                {selectedPreset.fields.map(f => (
                  <div key={f.key} className="form-field" style={f.type === "checkbox" ? { gridColumn: "1 / -1" } : {}}>
                    {f.type === "checkbox" ? (
                      <label className="check-row">
                        <input type="checkbox" checked={!!values[f.key]} onChange={e => setValue(f.key, e.target.checked)} />
                        <span className="check-label">{f.label}</span>
                      </label>
                    ) : (
                      <>
                        <label className="form-label">{f.label}</label>
                        {f.type === "select" ? (
                          <select className="form-select" value={String(values[f.key] ?? "")} onChange={e => setValue(f.key, e.target.value)}>
                            {f.options?.map(o => <option key={o} value={o}>{o || "Any"}</option>)}
                          </select>
                        ) : (
                          <input type={f.type} className="form-input" placeholder={f.placeholder} value={String(values[f.key] ?? "")} onChange={e => setValue(f.key, e.target.value)} />
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>

              <div className="title-row">
                <div className="form-label" style={{ marginBottom: 6 }}>Report Title</div>
                <input className="title-input" value={reportTitle} onChange={e => setReportTitle(e.target.value)} placeholder="Enter a title for this report" />
              </div>

              {preview && (
                <div className="preview-box">
                  <div className="preview-count">✓ {preview.count} student{preview.count !== 1 ? "s" : ""} match this filter</div>
                  {preview.sample.length > 0 && (
                    <div className="preview-names">e.g. {preview.sample.join(", ")}{preview.count > preview.sample.length ? ` and ${preview.count - preview.sample.length} more…` : ""}</div>
                  )}
                </div>
              )}

              {error && <div className="err-box">⚠ {error}</div>}

              <div className="action-row">
                <button className="btn-preview" onClick={previewReport} disabled={previewing}>
                  {previewing ? "Checking…" : "Preview count"}
                </button>
                <button className="btn-generate" onClick={generate} disabled={generating}>
  {generating ? "Generating PDF..." : "⬇ Download .pdf Report"}
</button>
              </div>
            </>
          )}
        </div>
      </div>
    </>
  );
}
