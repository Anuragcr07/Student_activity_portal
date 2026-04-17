"use client";

import { useState, useEffect, useRef } from "react";

// ── Types ─────────────────────────────────────────────────────────────────────
type ContentType = "SEMINAR" | "WEBINAR" | "HACKATHON" | "PLACEMENT" | "FACULTY" | "ANNOUNCEMENT";
type VisFilter = "all" | "visible" | "hidden";

interface ContentItem {
  id: string;
  type: ContentType;
  title: string;
  subtitle?: string;
  body?: string;
  imageUrl?: string;
  date?: string;
  tags: string[];
  visible: boolean;
  createdAt: string;
}

// ── Config ────────────────────────────────────────────────────────────────────
const TYPE_CFG: Record<ContentType, { label: string; icon: string; accent: string; bg: string; text: string }> = {
  SEMINAR:      { label: "Seminar",      icon: "🎤", accent: "#185FA5", bg: "#E6F1FB", text: "#0C447C" },
  WEBINAR:      { label: "Webinar",      icon: "💻", accent: "#534AB7", bg: "#EEEDFE", text: "#3C3489" },
  HACKATHON:    { label: "Hackathon",    icon: "⚡", accent: "#854F0B", bg: "#FAEEDA", text: "#633806" },
  PLACEMENT:    { label: "Placement",    icon: "📈", accent: "#3B6D11", bg: "#EAF3DE", text: "#27500A" },
  FACULTY:      { label: "Faculty",      icon: "👨‍🏫", accent: "#0F6E56", bg: "#E1F5EE", text: "#085041" },
  ANNOUNCEMENT: { label: "Announcement", icon: "📢", accent: "#993C1D", bg: "#FAECE7", text: "#712B13" },
};
const ALL_TYPES = Object.keys(TYPE_CFG) as ContentType[];

// ── Toast hook ────────────────────────────────────────────────────────────────
function useToast() {
  const [state, setState] = useState<{ msg: string; kind: "ok" | "err" } | null>(null);
  const show = (msg: string, kind: "ok" | "err" = "ok") => {
    setState({ msg, kind });
    setTimeout(() => setState(null), 3000);
  };
  return { toast: state, show };
}

// ── Three-dot menu ────────────────────────────────────────────────────────────
function CardMenu({ onEdit, onToggle, visible, onDelete }: {
  onEdit: () => void; onToggle: () => void; visible: boolean; onDelete: () => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const actions = [
    { label: "Edit", onClick: () => { onEdit(); setOpen(false); } },
    { label: visible ? "Hide from students" : "Show to students", onClick: () => { onToggle(); setOpen(false); } },
    { label: "Delete", onClick: () => { onDelete(); setOpen(false); }, danger: true },
  ];

  return (
    <div ref={ref} style={{ position: "relative", flexShrink: 0 }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{ width: 26, height: 26, borderRadius: 6, border: "0.5px solid #e2e8f0", background: "none", cursor: "pointer", display: "grid", placeItems: "center", fontSize: 15, color: "#94a3b8", transition: "border-color .15s" }}
        onMouseEnter={e => (e.currentTarget.style.borderColor = "#cbd5e1")}
        onMouseLeave={e => (e.currentTarget.style.borderColor = "#e2e8f0")}
      >
        ⋯
      </button>
      {open && (
        <div style={{ position: "absolute", right: 0, top: 30, background: "#fff", border: "0.5px solid #e2e8f0", borderRadius: 10, boxShadow: "0 4px 20px rgba(0,0,0,.1)", zIndex: 50, minWidth: 160, overflow: "hidden" }}>
          {actions.map(a => (
            <button
              key={a.label}
              onClick={a.onClick}
              style={{ display: "block", width: "100%", padding: "9px 14px", border: "none", background: "none", textAlign: "left", fontSize: 13, fontFamily: "inherit", cursor: "pointer", color: a.danger ? "#dc2626" : "#0f172a", transition: "background .1s" }}
              onMouseEnter={e => (e.currentTarget.style.background = "#f8fafc")}
              onMouseLeave={e => (e.currentTarget.style.background = "none")}
            >
              {a.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Content card ──────────────────────────────────────────────────────────────
function ContentCard({ item, onEdit, onToggle, onDelete }: {
  item: ContentItem; onEdit: () => void; onToggle: () => void; onDelete: () => void;
}) {
  const cfg = TYPE_CFG[item.type];
  const dateStr = item.date
    ? new Date(item.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
    : "";

  return (
    <div style={{
      background: "#fff", borderRadius: 12, border: "0.5px solid #e2e8f0",
      overflow: "hidden", transition: "border-color .15s",
      opacity: item.visible ? 1 : 0.5,
    }}
      onMouseEnter={e => (e.currentTarget.style.borderColor = "#cbd5e1")}
      onMouseLeave={e => (e.currentTarget.style.borderColor = "#e2e8f0")}
    >
      {/* Colored top bar */}
      <div style={{ height: 3, background: cfg.accent }} />

      <div style={{ padding: "14px 16px" }}>
        {/* Header row */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <span style={{
              display: "inline-flex", alignItems: "center", gap: 5,
              padding: "3px 9px", borderRadius: 100, fontSize: 11, fontWeight: 600,
              background: cfg.bg, color: cfg.text,
            }}>
              <span style={{ fontSize: 12 }}>{cfg.icon}</span>
              {cfg.label}
            </span>
            {!item.visible && (
              <span style={{ padding: "3px 8px", borderRadius: 6, fontSize: 10, fontWeight: 600, background: "#f1f5f9", color: "#64748b", textTransform: "uppercase", letterSpacing: "0.4px" }}>
                Hidden
              </span>
            )}
          </div>
          <CardMenu onEdit={onEdit} onToggle={onToggle} visible={item.visible} onDelete={onDelete} />
        </div>

        {/* Content */}
        <div style={{ fontSize: 14, fontWeight: 600, color: "#0f172a", lineHeight: 1.35, marginBottom: item.subtitle ? 4 : 0 }}>{item.title}</div>
        {item.subtitle && <div style={{ fontSize: 12, color: "#64748b", marginBottom: 8 }}>{item.subtitle}</div>}
        {item.body && (
          <div style={{
            fontSize: 12, color: "#94a3b8", lineHeight: 1.55, marginBottom: 10,
            display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
          }}>
            {item.body}
          </div>
        )}

        {/* Footer */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, paddingTop: 10, borderTop: "0.5px solid #f1f5f9" }}>
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
            {item.tags.slice(0, 3).map(t => (
              <span key={t} style={{ padding: "2px 7px", borderRadius: 4, fontSize: 10, fontWeight: 500, background: "#f8fafc", color: "#64748b", border: "0.5px solid #e2e8f0" }}>{t}</span>
            ))}
          </div>
          {dateStr && <span style={{ fontSize: 11, color: "#94a3b8", flexShrink: 0 }}>📅 {dateStr}</span>}
        </div>
      </div>
    </div>
  );
}

// ── Form modal ────────────────────────────────────────────────────────────────
function ContentForm({ initial, onSave, onClose }: {
  initial?: Partial<ContentItem>;
  onSave: (data: Partial<ContentItem>) => Promise<void>;
  onClose: () => void;
}) {
  const [type, setType] = useState<ContentType>(initial?.type ?? "SEMINAR");
  const [title, setTitle] = useState(initial?.title ?? "");
  const [subtitle, setSubtitle] = useState(initial?.subtitle ?? "");
  const [body, setBody] = useState(initial?.body ?? "");
  const [date, setDate] = useState(initial?.date ? initial.date.slice(0, 10) : "");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>(initial?.tags ?? []);
  const [visible, setVisible] = useState(initial?.visible ?? true);
  const [saving, setSaving] = useState(false);
  const [titleErr, setTitleErr] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => { titleRef.current?.focus(); }, []);

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) { setTags(ts => [...ts, t]); setTagInput(""); }
  };

  const save = async () => {
    if (!title.trim()) { setTitleErr(true); titleRef.current?.focus(); return; }
    setSaving(true);
    await onSave({ type, title: title.trim(), subtitle: subtitle.trim() || undefined, body: body.trim() || undefined, date: date || undefined, imageUrl: imageUrl.trim() || undefined, tags, visible });
    setSaving(false);
  };

  const fieldStyle = (err = false): React.CSSProperties => ({
    width: "100%", padding: "10px 12px", borderRadius: 10,
    border: `1.5px solid ${err ? "#ef4444" : "#e2e8f0"}`,
    background: "#fff", fontSize: 13, fontFamily: "inherit",
    outline: "none", color: "#0f172a", transition: "border-color .15s",
    boxSizing: "border-box",
  });

  const labelStyle: React.CSSProperties = { fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 6 };
  const optStyle: React.CSSProperties = { fontSize: 11, color: "#94a3b8", fontWeight: 400, marginLeft: 4 };

  return (
    <div style={{ minHeight: "100vh", background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "40px 24px" }}>
      <div style={{ background: "#fff", borderRadius: 18, width: "100%", maxWidth: 560, border: "0.5px solid #e2e8f0", overflow: "hidden" }}>

        {/* Modal header */}
        <div style={{ padding: "18px 24px", borderBottom: "0.5px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>{initial?.id ? "Edit content" : "Add content"}</div>
            <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2 }}>Visible to all students on the dashboard</div>
          </div>
          <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: 7, border: "0.5px solid #e2e8f0", background: "none", cursor: "pointer", fontSize: 14, color: "#64748b", display: "grid", placeItems: "center" }}>✕</button>
        </div>

        <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 18 }}>

          {/* Type selector */}
          <div>
            <label style={labelStyle}>Content type</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {ALL_TYPES.map(t => {
                const cfg = TYPE_CFG[t];
                const active = type === t;
                return (
                  <button key={t} onClick={() => setType(t)} style={{
                    padding: "6px 12px", borderRadius: 100, fontSize: 12, fontFamily: "inherit", cursor: "pointer",
                    border: active ? `1.5px solid ${cfg.accent}` : "1.5px solid #e2e8f0",
                    background: active ? cfg.bg : "transparent",
                    color: active ? cfg.text : "#64748b",
                    fontWeight: active ? 600 : 400, transition: "all .15s",
                    display: "inline-flex", alignItems: "center", gap: 5,
                  }}>
                    <span style={{ fontSize: 12 }}>{cfg.icon}</span> {cfg.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title */}
          <div>
            <label style={labelStyle}>Title <span style={{ color: "#ef4444" }}>*</span></label>
            <input
              ref={titleRef} value={title} onChange={e => { setTitle(e.target.value); setTitleErr(false); }}
              placeholder="e.g. Cloud Computing with AWS"
              style={fieldStyle(titleErr)}
              onFocus={e => (e.target.style.borderColor = titleErr ? "#ef4444" : "#2563eb")}
              onBlur={e => (e.target.style.borderColor = titleErr ? "#ef4444" : "#e2e8f0")}
            />
            {titleErr && <div style={{ fontSize: 11, color: "#ef4444", marginTop: 4 }}>✕ Title is required</div>}
          </div>

          {/* Subtitle */}
          <div>
            <label style={labelStyle}>Subtitle <span style={optStyle}>(optional)</span></label>
            <input
              value={subtitle} onChange={e => setSubtitle(e.target.value)}
              placeholder={type === "FACULTY" ? "e.g. HOD, AI & Machine Learning" : type === "PLACEMENT" ? "e.g. Avg Package: 6.5 LPA" : "e.g. Speaker: Dr. Priya Singh"}
              style={fieldStyle()}
              onFocus={e => (e.target.style.borderColor = "#2563eb")}
              onBlur={e => (e.target.style.borderColor = "#e2e8f0")}
            />
          </div>

          {/* Description */}
          <div>
            <label style={labelStyle}>Description <span style={optStyle}>(optional)</span></label>
            <textarea
              value={body} onChange={e => setBody(e.target.value)} rows={3}
              placeholder="Full description shown when student clicks 'View details'…"
              style={{ ...fieldStyle(), resize: "vertical", lineHeight: 1.6 }}
              onFocus={e => (e.target.style.borderColor = "#2563eb")}
              onBlur={e => (e.target.style.borderColor = "#e2e8f0")}
            />
          </div>

          {/* Date + Image */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div>
              <label style={labelStyle}>Date <span style={optStyle}>(optional)</span></label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} style={fieldStyle()}
                onFocus={e => (e.target.style.borderColor = "#2563eb")} onBlur={e => (e.target.style.borderColor = "#e2e8f0")} />
            </div>
            <div>
              <label style={labelStyle}>Image URL <span style={optStyle}>(optional)</span></label>
              <input value={imageUrl} onChange={e => setImageUrl(e.target.value)} placeholder="https://…" style={fieldStyle()}
                onFocus={e => (e.target.style.borderColor = "#2563eb")} onBlur={e => (e.target.style.borderColor = "#e2e8f0")} />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label style={labelStyle}>Tags</label>
            {tags.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
                {tags.map(tg => (
                  <span key={tg} style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 9px", borderRadius: 100, background: "#eff6ff", color: "#1d4ed8", fontSize: 12, fontWeight: 600 }}>
                    {tg}
                    <button onClick={() => setTags(ts => ts.filter(t => t !== tg))} style={{ background: "none", border: "none", cursor: "pointer", color: "#2563eb", fontSize: 14, lineHeight: 1, padding: 0, display: "flex" }}>×</button>
                  </span>
                ))}
              </div>
            )}
            <div style={{ display: "flex", gap: 8 }}>
              <input value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => e.key === "Enter" && addTag()}
                placeholder="Type tag and press Enter or Add" style={{ ...fieldStyle(), flex: 1 }}
                onFocus={e => (e.target.style.borderColor = "#2563eb")} onBlur={e => (e.target.style.borderColor = "#e2e8f0")} />
              <button onClick={addTag} style={{ padding: "10px 16px", borderRadius: 10, border: "1.5px solid #e2e8f0", background: "#f8fafc", fontSize: 12, fontWeight: 600, fontFamily: "inherit", cursor: "pointer", color: "#475569", whiteSpace: "nowrap", transition: "all .15s" }}>
                + Add
              </button>
            </div>
          </div>

          {/* Visibility toggle */}
          <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
            <div onClick={() => setVisible(v => !v)} style={{ width: 38, height: 22, borderRadius: 11, background: visible ? "#2563eb" : "#e2e8f0", position: "relative", transition: "background .2s", cursor: "pointer", flexShrink: 0 }}>
              <div style={{ position: "absolute", top: 3, left: visible ? 19 : 3, width: 16, height: 16, borderRadius: "50%", background: "#fff", transition: "left .2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)" }} />
            </div>
            <span style={{ fontSize: 13, color: "#475569" }}>
              {visible ? "Visible to students on dashboard" : "Hidden from students"}
            </span>
          </label>
        </div>

        {/* Modal footer */}
        <div style={{ padding: "16px 24px", borderTop: "0.5px solid #f1f5f9", display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, padding: "10px 0", borderRadius: 10, border: "1.5px solid #e2e8f0", background: "none", fontSize: 13, fontWeight: 600, fontFamily: "inherit", cursor: "pointer", color: "#64748b", transition: "background .15s" }}>
            Cancel
          </button>
          <button onClick={save} disabled={saving} style={{ flex: 2, padding: "10px 0", borderRadius: 10, border: "none", background: saving ? "#94a3b8" : "#0c1a2e", color: "#fff", fontSize: 13, fontWeight: 700, fontFamily: "inherit", cursor: saving ? "not-allowed" : "pointer", transition: "background .15s" }}>
            {saving ? "Saving…" : initial?.id ? "Save changes" : "Add to dashboard"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Delete confirm ────────────────────────────────────────────────────────────
function DeleteModal({ item, onConfirm, onCancel }: { item: ContentItem; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div style={{ minHeight: 320, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, position: "fixed", inset: 0, zIndex: 300 }}>
      <div style={{ background: "#fff", borderRadius: 18, padding: 28, maxWidth: 380, width: "100%", border: "0.5px solid #e2e8f0" }}>
        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 8, color: "#0f172a" }}>Delete this item?</div>
        <div style={{ fontSize: 13, color: "#64748b", lineHeight: 1.6, marginBottom: 24 }}>
          "<strong style={{ color: "#0f172a" }}>{item.title}</strong>" will be permanently removed and no longer shown to students.
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={onCancel} style={{ flex: 1, padding: 10, borderRadius: 10, border: "1.5px solid #e2e8f0", background: "none", fontSize: 13, fontWeight: 600, fontFamily: "inherit", cursor: "pointer", color: "#64748b" }}>Cancel</button>
          <button onClick={onConfirm} style={{ flex: 1, padding: 10, borderRadius: 10, border: "none", background: "#dc2626", color: "#fff", fontSize: 13, fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}>Delete</button>
        </div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function DashboardContentPage() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeType, setActiveType] = useState<ContentType | "ALL">("ALL");
  const [visFilter, setVisFilter] = useState<VisFilter>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ContentItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContentItem | null>(null);
  const { toast, show: showToast } = useToast();

  const token = () => localStorage.getItem("auth_token") ?? "";

  const fetchItems = () => {
    setLoading(true);
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/content/all`, {
      headers: { Authorization: `Bearer ${token()}` },
    })
      .then(r => r.json())
      .then(setItems)
      .catch(() => showToast("Could not load content", "err"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchItems(); }, []);

  const createItem = async (data: Partial<ContentItem>) => {
    const r = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/content`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
      body: JSON.stringify(data),
    });
    if (r.ok) { showToast("Content added successfully"); setFormOpen(false); fetchItems(); }
    else showToast("Failed to add content", "err");
  };

  const updateItem = async (id: string, data: Partial<ContentItem>) => {
    const r = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/content/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
      body: JSON.stringify(data),
    });
    if (r.ok) { showToast("Changes saved"); setEditing(null); setFormOpen(false); fetchItems(); }
    else showToast("Failed to save changes", "err");
  };

  const toggleItem = async (id: string) => {
    const r = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/content/${id}/toggle`, {
      method: "PATCH", headers: { Authorization: `Bearer ${token()}` },
    });
    if (r.ok) { showToast("Visibility updated"); fetchItems(); }
    else showToast("Failed to update visibility", "err");
  };

  const deleteItem = async (id: string) => {
    const r = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/content/${id}`, {
      method: "DELETE", headers: { Authorization: `Bearer ${token()}` },
    });
    if (r.ok) { showToast("Item deleted"); setDeleteTarget(null); fetchItems(); }
    else showToast("Failed to delete", "err");
  };

  const filtered = items.filter(it => {
    if (activeType !== "ALL" && it.type !== activeType) return false;
    if (visFilter === "visible" && !it.visible) return false;
    if (visFilter === "hidden" && it.visible) return false;
    return true;
  });

  const visibleCount = items.filter(i => i.visible).length;
  const hiddenCount = items.filter(i => !i.visible).length;

  const pillBase: React.CSSProperties = { padding: "6px 13px", borderRadius: 100, fontSize: 12, fontFamily: "inherit", cursor: "pointer", border: "0.5px solid #e2e8f0", background: "none", transition: "all .15s", display: "inline-flex", alignItems: "center", gap: 5, color: "#64748b" };
  const pillActive: React.CSSProperties = { background: "#f8fafc", color: "#0f172a", borderColor: "#94a3b8", fontWeight: 600 };

  return (
    <>
      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        .fade-in { animation: fadeUp .3s ease both; }
        .content-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(268px, 1fr)); gap: 12px; }
        @keyframes shimmer { to { background-position: -200% 0 } }
        .sk { background: linear-gradient(90deg, #f1f5f9 25%, #e8edf2 50%, #f1f5f9 75%); background-size: 200%; animation: shimmer 1.4s infinite; border-radius: 10px; }
        @keyframes toast-in { from{opacity:0;transform:translateX(-50%) translateY(12px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
        .toast-bar { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); padding: 11px 22px; border-radius: 12px; font-size: 13px; font-weight: 600; font-family: inherit; z-index: 999; animation: toast-in .25s ease; white-space: nowrap; box-shadow: 0 4px 16px rgba(0,0,0,.15); }
      `}</style>

      {/* ── Page header ──────────────────────────────────────────────────── */}
      <div className="fade-in" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 24, gap: 16 }}>
        <div>
          <div style={{ fontSize: 20, fontWeight: 700, color: "#0f172a", letterSpacing: "-0.3px" }}>Dashboard content</div>
          <div style={{ fontSize: 13, color: "#94a3b8", marginTop: 3 }}>
            {loading ? "Loading…" : `${visibleCount} visible · ${hiddenCount} hidden · ${items.length} total`}
          </div>
        </div>
        <button
          onClick={() => { setEditing(null); setFormOpen(true); }}
          style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "9px 18px", borderRadius: 10, border: "none", background: "#0c1a2e", color: "#fff", fontSize: 13, fontWeight: 700, fontFamily: "inherit", cursor: "pointer", flexShrink: 0, transition: "opacity .15s" }}
          onMouseEnter={e => (e.currentTarget.style.opacity = "0.85")}
          onMouseLeave={e => (e.currentTarget.style.opacity = "1")}
        >
          + Add content
        </button>
      </div>

      {/* ── Type summary tiles ────────────────────────────────────────────── */}
      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 10, marginBottom: 20 }}>
          {[...Array(6)].map((_, i) => <div key={i} className="sk" style={{ height: 104 }} />)}
        </div>
      ) : (
        <div className="fade-in" style={{ display: "grid", gridTemplateColumns: "repeat(6,1fr)", gap: 10, marginBottom: 20, animationDelay: "40ms" }}>
          {ALL_TYPES.map(t => {
            const cfg = TYPE_CFG[t];
            const count = items.filter(i => i.type === t).length;
            const isActive = activeType === t;
            return (
              <div
                key={t}
                onClick={() => setActiveType(isActive ? "ALL" : t)}
                style={{
                  background: isActive ? cfg.bg : "#fff",
                  borderRadius: 12,
                  border: isActive ? `1.5px solid ${cfg.accent}` : "0.5px solid #e2e8f0",
                  padding: "14px 14px 12px",
                  cursor: "pointer", transition: "all .15s",
                  position: "relative", overflow: "hidden",
                }}
                onMouseEnter={e => { if (!isActive) (e.currentTarget as HTMLDivElement).style.borderColor = "#cbd5e1"; }}
                onMouseLeave={e => { if (!isActive) (e.currentTarget as HTMLDivElement).style.borderColor = "#e2e8f0"; }}
              >
                {/* Accent top bar */}
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: cfg.accent, borderRadius: "12px 12px 0 0" }} />
                {/* Icon box */}
                <div style={{ width: 34, height: 34, borderRadius: 8, background: isActive ? "rgba(255,255,255,0.6)" : cfg.bg, display: "grid", placeItems: "center", marginBottom: 10 }}>
                  <span style={{ fontSize: 16 }}>{cfg.icon}</span>
                </div>
                <div style={{ fontSize: 26, fontWeight: 700, fontFamily: "monospace", color: isActive ? cfg.text : "#0f172a", letterSpacing: "-1px", lineHeight: 1, marginBottom: 4 }}>
                  {count}
                </div>
                <div style={{ fontSize: 11, color: isActive ? cfg.text : "#94a3b8", fontWeight: isActive ? 600 : 400, opacity: isActive ? 0.8 : 1 }}>{cfg.label}</div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Filter toolbar ────────────────────────────────────────────────── */}
      <div className="fade-in" style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20, padding: "10px 14px", background: "#fff", borderRadius: 12, border: "0.5px solid #e2e8f0", flexWrap: "wrap", animationDelay: "60ms" }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.8px", marginRight: 2 }}>Type</span>

        {/* All types pill */}
        <button
          style={{ ...pillBase, ...(activeType === "ALL" ? pillActive : {}) }}
          onClick={() => setActiveType("ALL")}
        >
          All types
        </button>

        {/* Per-type pills */}
        {ALL_TYPES.map(t => {
          const cfg = TYPE_CFG[t];
          const isA = activeType === t;
          return (
            <button
              key={t}
              onClick={() => setActiveType(isA ? "ALL" : t)}
              style={{
                ...pillBase,
                ...(isA ? { background: cfg.bg, color: cfg.text, borderColor: cfg.accent, fontWeight: 600 } : {}),
              }}
            >
              <span style={{ fontSize: 12 }}>{cfg.icon}</span>
              {cfg.label}
            </button>
          );
        })}

        {/* Divider */}
        <div style={{ width: 1, height: 18, background: "#e2e8f0", margin: "0 4px", flexShrink: 0 }} />

        <span style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.8px", marginRight: 2 }}>Status</span>

        {(["all", "visible", "hidden"] as VisFilter[]).map(v => (
          <button
            key={v}
            onClick={() => setVisFilter(v)}
            style={{ ...pillBase, ...(visFilter === v ? pillActive : {}) }}
          >
            {v === "all" ? "All" : v === "visible" ? "👁 Visible" : "🚫 Hidden"}
          </button>
        ))}

        {/* Clear */}
        {(activeType !== "ALL" || visFilter !== "all") && (
          <button
            onClick={() => { setActiveType("ALL"); setVisFilter("all"); }}
            style={{ marginLeft: 4, fontSize: 12, color: "#ef4444", background: "none", border: "none", cursor: "pointer", fontFamily: "inherit", fontWeight: 600, padding: "4px 8px", borderRadius: 6 }}
          >
            Clear
          </button>
        )}

        <div style={{ marginLeft: "auto", fontSize: 12, color: "#94a3b8", flexShrink: 0 }}>
          {filtered.length} item{filtered.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* ── Content grid / empty state ─────────────────────────────────── */}
      {loading ? (
        <div className="content-grid">
          {[...Array(6)].map((_, i) => <div key={i} className="sk" style={{ height: 168 }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="fade-in" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "56px 24px", background: "#fff", borderRadius: 14, border: "0.5px solid #e2e8f0", animationDelay: "80ms" }}>
          <div style={{ width: 52, height: 52, borderRadius: 14, background: "#f8fafc", border: "0.5px solid #e2e8f0", display: "grid", placeItems: "center", fontSize: 24, marginBottom: 16 }}>📭</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", marginBottom: 6 }}>No content here yet</div>
          <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: 22, textAlign: "center", maxWidth: 300 }}>
            Add seminars, hackathons, placements and more to populate the student dashboard.
          </div>
          <button
            onClick={() => { setEditing(null); setFormOpen(true); }}
            style={{ padding: "9px 20px", borderRadius: 10, border: "none", background: "#0c1a2e", color: "#fff", fontSize: 13, fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}
          >
            + Add first item
          </button>
        </div>
      ) : (
        <div className="content-grid fade-in" style={{ animationDelay: "80ms" }}>
          {filtered.map(item => (
            <ContentCard
              key={item.id}
              item={item}
              onEdit={() => { setEditing(item); setFormOpen(true); }}
              onToggle={() => toggleItem(item.id)}
              onDelete={() => setDeleteTarget(item)}
            />
          ))}
        </div>
      )}

      {/* ── Form modal ────────────────────────────────────────────────────── */}
      {formOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 200, overflowY: "auto" }}>
          <ContentForm
            initial={editing ?? undefined}
            onSave={editing ? data => updateItem(editing.id, data) : createItem}
            onClose={() => { setFormOpen(false); setEditing(null); }}
          />
        </div>
      )}

      {/* ── Delete modal ──────────────────────────────────────────────────── */}
      {deleteTarget && (
        <DeleteModal
          item={deleteTarget}
          onConfirm={() => deleteItem(deleteTarget.id)}
          onCancel={() => setDeleteTarget(null)}
        />
      )}

      {/* ── Toast ─────────────────────────────────────────────────────────── */}
      {toast && (
        <div
          className="toast-bar"
          style={{ background: toast.kind === "ok" ? "#0f172a" : "#dc2626", color: "#fff" }}
        >
          {toast.kind === "ok" ? "✓ " : "⚠ "}{toast.msg}
        </div>
      )}
    </>
  );
}