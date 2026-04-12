"use client";
import { useState } from "react";
import { api } from "@/lib/api";

export function ReportGenerator() {
  const [title, setTitle] = useState("Student Report");
  const [filters, setFilters] = useState({
    cgpaMin: "", class: "", hackathonWinner: false, hasAchievement: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generate = async () => {
    setLoading(true);
    setError("");
    try {
      await api.reports.generate(title, {
        ...(filters.cgpaMin ? { cgpaMin: Number(filters.cgpaMin) } : {}),
        ...(filters.class ? { class: filters.class } : {}),
        ...(filters.hackathonWinner ? { hackathonWinner: true } : {}),
        ...(filters.hasAchievement ? { hasAchievement: true } : {}),
      });
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ background: "#fff", borderRadius: 20, padding: 32, border: "1px solid #f1f5f9", maxWidth: 560 }}>
      <style>{`
        .rg-label { font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px; }
        .rg-input { width: 100%; border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px 14px; font-size: 13px; font-family: inherit; outline: none; transition: border-color .15s; }
        .rg-input:focus { border-color: #2563eb; }
        .rg-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 16px; }
        .rg-check { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #475569; cursor: pointer; margin-top: 16px; }
        .rg-check input[type=checkbox] { width: 16px; height: 16px; accent-color: #2563eb; cursor: pointer; }
        .rg-btn { margin-top: 24px; width: 100%; padding: 12px; border-radius: 12px; background: #2563eb; color: #fff; border: none; font-size: 14px; font-weight: 700; font-family: inherit; cursor: pointer; transition: background .15s; }
        .rg-btn:hover:not(:disabled) { background: #1d4ed8; }
        .rg-btn:disabled { background: #94a3b8; cursor: not-allowed; }
        .rg-error { margin-top: 12px; padding: 10px 14px; background: #fef2f2; border: 1px solid #fecaca; border-radius: 8px; font-size: 13px; color: #dc2626; }
      `}</style>

      <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>Generate Report</div>
      <div style={{ fontSize: 13, color: "#64748b", marginBottom: 24 }}>Filter students and download a .docx report</div>

      <div className="rg-label">Report Title</div>
      <input className="rg-input" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. High CGPA Students 2024" />

      <div className="rg-row">
        <div>
          <div className="rg-label">Minimum CGPA</div>
          <input className="rg-input" type="number" min={0} max={10} step={0.1} value={filters.cgpaMin} onChange={e => setFilters(f => ({ ...f, cgpaMin: e.target.value }))} placeholder="e.g. 7.5" />
        </div>
        <div>
          <div className="rg-label">Class / Year</div>
          <input className="rg-input" value={filters.class} onChange={e => setFilters(f => ({ ...f, class: e.target.value }))} placeholder="e.g. TE-IT" />
        </div>
      </div>

      <label className="rg-check">
        <input type="checkbox" checked={filters.hackathonWinner} onChange={e => setFilters(f => ({ ...f, hackathonWinner: e.target.checked }))} />
        Hackathon winners only
      </label>

      <label className="rg-check">
        <input type="checkbox" checked={filters.hasAchievement} onChange={e => setFilters(f => ({ ...f, hasAchievement: e.target.checked }))} />
        Students with achievements
      </label>

      <button className="rg-btn" onClick={generate} disabled={loading}>
        {loading ? "Generating…" : "⬇ Download .docx Report"}
      </button>

      {error && <div className="rg-error">{error}</div>}
    </div>
  );
}
