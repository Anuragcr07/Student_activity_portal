"use client";

import { useState, useEffect, useRef } from "react";

// ── Types ─────────────────────────────────────────────────────────────────────
type ContentType = "SEMINAR" | "WEBINAR" | "HACKATHON" | "PLACEMENT" | "FACULTY" | "ANNOUNCEMENT";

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

// ── Constants ─────────────────────────────────────────────────────────────────
const TYPE_CONFIG: Record<ContentType, { label: string; icon: string; accent: string; bg: string; text: string }> = {
  SEMINAR:      { label: "Seminar",      icon: "🎤", accent: "#378ADD", bg: "#E6F1FB", text: "#0C447C" },
  WEBINAR:      { label: "Webinar",      icon: "💻", accent: "#7F77DD", bg: "#EEEDFE", text: "#3C3489" },
  HACKATHON:    { label: "Hackathon",    icon: "⚡", accent: "#BA7517", bg: "#FAEEDA", text: "#633806" },
  PLACEMENT:    { label: "Placement",    icon: "📈", accent: "#639922", bg: "#EAF3DE", text: "#27500A" },
  FACULTY:      { label: "Faculty",      icon: "👨‍🏫", accent: "#0F6E56", bg: "#E1F5EE", text: "#085041" },
  ANNOUNCEMENT: { label: "Announcement", icon: "📢", accent: "#D85A30", bg: "#FAECE7", text: "#712B13" },
};

const ALL_TYPES = Object.keys(TYPE_CONFIG) as ContentType[];

// ── Toast ─────────────────────────────────────────────────────────────────────
function useToast() {
  const [msg, setMsg] = useState("");
  const [kind, setKind] = useState<"ok" | "err">("ok");
  const show = (m: string, k: "ok" | "err" = "ok") => {
    setMsg(m); setKind(k);
    setTimeout(() => setMsg(""), 3000);
  };
  return { msg, kind, show };
}

// ── Form modal ────────────────────────────────────────────────────────────────
function ContentForm({
  initial, onSave, onClose,
}: {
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
  const [errors, setErrors] = useState<Record<string, string>>({});
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => { titleRef.current?.focus(); }, []);

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) { setTags(tgs => [...tgs, t]); setTagInput(""); }
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (!title.trim()) e.title = "Title is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const save = async () => {
    if (!validate()) return;
    setSaving(true);
    await onSave({ type, title: title.trim(), subtitle: subtitle.trim() || undefined, body: body.trim() || undefined, date: date || undefined, imageUrl: imageUrl.trim() || undefined, tags, visible });
    setSaving(false);
  };

  const isEditing = !!initial?.id;

  return (
    <div style={{ minHeight: "100vh", background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "flex-start", justifyContent: "center", padding: "40px 24px" }}>
      <div style={{ background: "var(--color-background-primary)", borderRadius: "var(--border-radius-xl)", width: "100%", maxWidth: 560, border: "0.5px solid var(--color-border-tertiary)", overflow: "hidden" }}>
        {/* Header */}
        <div style={{ padding: "20px 24px", borderBottom: "0.5px solid var(--color-border-tertiary)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <div style={{ fontSize: 16, fontWeight: 500, color: "var(--color-text-primary)" }}>{isEditing ? "Edit content" : "Add content"}</div>
            <div style={{ fontSize: 12, color: "var(--color-text-tertiary)", marginTop: 2 }}>Visible to students on the dashboard</div>
          </div>
          <button onClick={onClose} style={{ width: 28, height: 28, borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-secondary)", background: "none", cursor: "pointer", fontSize: 14, color: "var(--color-text-secondary)", display: "grid", placeItems: "center" }}>✕</button>
        </div>

        {/* Body */}
        <div style={{ padding: 24, display: "flex", flexDirection: "column", gap: 18 }}>

          {/* Type pills */}
          <div>
            <label style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)", display: "block", marginBottom: 8 }}>Content type</label>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {ALL_TYPES.map(t => {
                const cfg = TYPE_CONFIG[t];
                const active = type === t;
                return (
                  <button key={t} onClick={() => setType(t)} style={{
                    padding: "5px 12px", borderRadius: 100, fontSize: 12, fontFamily: "var(--font-sans)", cursor: "pointer",
                    border: active ? `1.5px solid ${cfg.accent}` : "1.5px solid var(--color-border-tertiary)",
                    background: active ? cfg.bg : "none", color: active ? cfg.text : "var(--color-text-secondary)",
                    fontWeight: active ? 500 : 400, transition: "all .15s",
                  }}>
                    {cfg.icon} {cfg.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Title */}
          <div>
            <label style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)", display: "block", marginBottom: 6 }}>Title <span style={{ color: "var(--color-text-danger)" }}>*</span></label>
            <input ref={titleRef} value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Cloud Computing with AWS" style={{ width: "100%", padding: "10px 12px", borderRadius: "var(--border-radius-md)", border: errors.title ? "1.5px solid var(--color-border-danger)" : "1.5px solid var(--color-border-secondary)", background: "var(--color-background-primary)", fontSize: 14, fontFamily: "var(--font-sans)", outline: "none", color: "var(--color-text-primary)" }} />
            {errors.title && <div style={{ fontSize: 11, color: "var(--color-text-danger)", marginTop: 4 }}>✕ {errors.title}</div>}
          </div>

          {/* Subtitle */}
          <div>
            <label style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)", display: "block", marginBottom: 6 }}>Subtitle <span style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>(optional)</span></label>
            <input value={subtitle} onChange={e => setSubtitle(e.target.value)} placeholder={type === "FACULTY" ? "e.g. HOD, AI & Machine Learning" : type === "PLACEMENT" ? "e.g. Avg Package: 6.5 LPA" : "e.g. Speaker: Dr. Priya Singh"} style={{ width: "100%", padding: "10px 12px", borderRadius: "var(--border-radius-md)", border: "1.5px solid var(--color-border-secondary)", background: "var(--color-background-primary)", fontSize: 14, fontFamily: "var(--font-sans)", outline: "none", color: "var(--color-text-primary)" }} />
          </div>

          {/* Body */}
          <div>
            <label style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)", display: "block", marginBottom: 6 }}>Description <span style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>(optional)</span></label>
            <textarea value={body} onChange={e => setBody(e.target.value)} rows={3} placeholder="Full description shown when student clicks 'View details'…" style={{ width: "100%", padding: "10px 12px", borderRadius: "var(--border-radius-md)", border: "1.5px solid var(--color-border-secondary)", background: "var(--color-background-primary)", fontSize: 14, fontFamily: "var(--font-sans)", outline: "none", resize: "vertical", color: "var(--color-text-primary)" }} />
          </div>

          {/* Date + Image row */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)", display: "block", marginBottom: 6 }}>Date <span style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>(optional)</span></label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} style={{ width: "100%", padding: "10px 12px", borderRadius: "var(--border-radius-md)", border: "1.5px solid var(--color-border-secondary)", background: "var(--color-background-primary)", fontSize: 14, fontFamily: "var(--font-sans)", outline: "none", color: "var(--color-text-primary)" }} />
            </div>
            <div>
              <label style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)", display: "block", marginBottom: 6 }}>Image URL <span style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>(optional)</span></label>
              <input value={imageUrl} onChange={e => setImageUrl(e.target.value)} placeholder="https://..." style={{ width: "100%", padding: "10px 12px", borderRadius: "var(--border-radius-md)", border: "1.5px solid var(--color-border-secondary)", background: "var(--color-background-primary)", fontSize: 14, fontFamily: "var(--font-sans)", outline: "none", color: "var(--color-text-primary)" }} />
            </div>
          </div>

          {/* Tags */}
          <div>
            <label style={{ fontSize: 12, fontWeight: 500, color: "var(--color-text-secondary)", display: "block", marginBottom: 6 }}>Tags</label>
            {tags.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
                {tags.map(tg => (
                  <span key={tg} style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 8px", borderRadius: 100, background: "var(--color-background-info)", color: "var(--color-text-info)", fontSize: 12, fontWeight: 500 }}>
                    {tg}
                    <button onClick={() => setTags(ts => ts.filter(t => t !== tg))} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--color-text-info)", fontSize: 13, lineHeight: 1, padding: 0, display: "flex" }}>×</button>
                  </span>
                ))}
              </div>
            )}
            <div style={{ display: "flex", gap: 8 }}>
              <input value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => e.key === "Enter" && addTag()} placeholder="Type tag and press Enter" style={{ flex: 1, padding: "8px 12px", borderRadius: "var(--border-radius-md)", border: "1.5px solid var(--color-border-secondary)", background: "var(--color-background-primary)", fontSize: 13, fontFamily: "var(--font-sans)", outline: "none", color: "var(--color-text-primary)" }} />
              <button onClick={addTag} style={{ padding: "8px 14px", borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-secondary)", background: "var(--color-background-secondary)", fontSize: 12, fontFamily: "var(--font-sans)", cursor: "pointer", color: "var(--color-text-secondary)", whiteSpace: "nowrap" }}>+ Add</button>
            </div>
          </div>

          {/* Visible toggle */}
          <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
            <div onClick={() => setVisible(v => !v)} style={{ width: 36, height: 20, borderRadius: 10, background: visible ? "#378ADD" : "var(--color-border-secondary)", position: "relative", transition: "background .2s", cursor: "pointer", flexShrink: 0 }}>
              <div style={{ position: "absolute", top: 2, left: visible ? 18 : 2, width: 16, height: 16, borderRadius: "50%", background: "#fff", transition: "left .2s" }} />
            </div>
            <span style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>
              {visible ? "Visible to students on dashboard" : "Hidden from students"}
            </span>
          </label>
        </div>

        {/* Footer */}
        <div style={{ padding: "16px 24px", borderTop: "0.5px solid var(--color-border-tertiary)", display: "flex", gap: 10 }}>
          <button onClick={onClose} style={{ flex: 1, padding: 10, borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-secondary)", background: "none", fontSize: 13, fontFamily: "var(--font-sans)", cursor: "pointer", color: "var(--color-text-secondary)" }}>Cancel</button>
          <button onClick={save} disabled={saving} style={{ flex: 2, padding: 10, borderRadius: "var(--border-radius-md)", border: "none", background: "#0C447C", color: "#fff", fontSize: 13, fontWeight: 500, fontFamily: "var(--font-sans)", cursor: saving ? "not-allowed" : "pointer", opacity: saving ? 0.7 : 1 }}>
            {saving ? "Saving…" : isEditing ? "Save changes" : "Add to dashboard"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Content card (student-side preview) ───────────────────────────────────────
function ContentCard({ item, onEdit, onToggle, onDelete }: {
  item: ContentItem;
  onEdit: () => void;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const cfg = TYPE_CONFIG[item.type];
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div style={{
      background: "var(--color-background-primary)", borderRadius: "var(--border-radius-lg)",
      border: `0.5px solid ${item.visible ? "var(--color-border-tertiary)" : "var(--color-border-tertiary)"}`,
      overflow: "hidden", transition: "border-color .15s",
      opacity: item.visible ? 1 : 0.55,
      position: "relative",
    }}>
      {/* Type accent bar */}
      <div style={{ height: 3, background: cfg.accent }} />

      <div style={{ padding: "14px 16px" }}>
        {/* Top row */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 8, marginBottom: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 14 }}>{cfg.icon}</span>
            <span style={{ padding: "2px 8px", borderRadius: 100, fontSize: 10, fontWeight: 500, background: cfg.bg, color: cfg.text }}>{cfg.label}</span>
            {!item.visible && <span style={{ padding: "2px 8px", borderRadius: 100, fontSize: 10, fontWeight: 500, background: "var(--color-background-secondary)", color: "var(--color-text-tertiary)" }}>Hidden</span>}
          </div>
          {/* Action menu */}
          <div style={{ position: "relative" }}>
            <button onClick={() => setMenuOpen(m => !m)} style={{ width: 28, height: 28, borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-tertiary)", background: "none", cursor: "pointer", fontSize: 14, color: "var(--color-text-tertiary)", display: "grid", placeItems: "center" }}>⋯</button>
            {menuOpen && (
              <div onMouseLeave={() => setMenuOpen(false)} style={{ position: "absolute", right: 0, top: 32, background: "var(--color-background-primary)", border: "0.5px solid var(--color-border-secondary)", borderRadius: "var(--border-radius-lg)", boxShadow: "0 4px 16px rgba(0,0,0,.1)", zIndex: 10, minWidth: 140, overflow: "hidden" }}>
                {[
                  { label: "Edit", action: () => { onEdit(); setMenuOpen(false); } },
                  { label: item.visible ? "Hide from students" : "Show to students", action: () => { onToggle(); setMenuOpen(false); } },
                  { label: "Delete", action: () => { onDelete(); setMenuOpen(false); }, danger: true },
                ].map(m => (
                  <button key={m.label} onClick={m.action} style={{ display: "block", width: "100%", padding: "9px 14px", border: "none", background: "none", textAlign: "left", fontSize: 13, fontFamily: "var(--font-sans)", cursor: "pointer", color: (m as any).danger ? "var(--color-text-danger)" : "var(--color-text-primary)", transition: "background .1s" }}
                    onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.background = "var(--color-background-secondary)"}
                    onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.background = "none"}>
                    {m.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        <div style={{ fontSize: 14, fontWeight: 500, color: "var(--color-text-primary)", marginBottom: item.subtitle ? 4 : 0, lineHeight: 1.35 }}>{item.title}</div>
        {item.subtitle && <div style={{ fontSize: 12, color: "var(--color-text-secondary)", marginBottom: 8 }}>{item.subtitle}</div>}
        {item.body && <div style={{ fontSize: 12, color: "var(--color-text-tertiary)", lineHeight: 1.5, marginBottom: 8, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{item.body}</div>}

        {/* Footer */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 10, paddingTop: 10, borderTop: "0.5px solid var(--color-border-tertiary)" }}>
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
            {item.tags.slice(0, 3).map(t => (
              <span key={t} style={{ padding: "2px 6px", borderRadius: 4, fontSize: 10, fontWeight: 500, background: "var(--color-background-secondary)", color: "var(--color-text-tertiary)" }}>{t}</span>
            ))}
          </div>
          {item.date && <div style={{ fontSize: 11, color: "var(--color-text-tertiary)" }}>📅 {new Date(item.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</div>}
        </div>
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function DashboardContentPage() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<ContentType | "ALL">("ALL");
  const [visFilter, setVisFilter] = useState<"all" | "visible" | "hidden">("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ContentItem | null>(null);
  const [deleteModal, setDeleteModal] = useState<ContentItem | null>(null);
  const { msg: toast, kind: toastKind, show: showToast } = useToast();

  const token = () => localStorage.getItem("auth_token") ?? "";

  const fetchItems = () => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/content/all`, {
      headers: { Authorization: `Bearer ${token()}` },
    })
      .then(r => r.json())
      .then(setItems)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchItems(); }, []);

  const createItem = async (data: Partial<ContentItem>) => {
    const r = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/content`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
      body: JSON.stringify(data),
    });
    if (r.ok) { showToast("Content added"); setFormOpen(false); fetchItems(); }
    else showToast("Failed to add", "err");
  };

  const updateItem = async (id: string, data: Partial<ContentItem>) => {
    const r = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/content/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
      body: JSON.stringify(data),
    });
    if (r.ok) { showToast("Saved"); setEditing(null); fetchItems(); }
    else showToast("Failed to save", "err");
  };

  const toggleItem = async (id: string) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/content/${id}/toggle`, {
      method: "PATCH", headers: { Authorization: `Bearer ${token()}` },
    });
    showToast("Visibility updated");
    fetchItems();
  };

  const deleteItem = async (id: string) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/content/${id}`, {
      method: "DELETE", headers: { Authorization: `Bearer ${token()}` },
    });
    showToast("Deleted");
    setDeleteModal(null);
    fetchItems();
  };

  const filtered = items.filter(it => {
    if (typeFilter !== "ALL" && it.type !== typeFilter) return false;
    if (visFilter === "visible" && !it.visible) return false;
    if (visFilter === "hidden" && it.visible) return false;
    return true;
  });

  const visibleCount = items.filter(i => i.visible).length;
  const hiddenCount = items.filter(i => !i.visible).length;

  return (
    <>
      <style>{`
        @keyframes fadeUp { from { opacity:0; transform:translateY(10px) } to { opacity:1; transform:translateY(0) } }
        .page-anim { animation: fadeUp .35s ease both; }
        .sk { background: linear-gradient(90deg, var(--color-border-tertiary) 25%, var(--color-background-secondary) 50%, var(--color-border-tertiary) 75%); background-size: 200%; animation: shimmer 1.4s infinite; border-radius: var(--border-radius-md); }
        @keyframes shimmer { to { background-position: -200% 0 } }
        .filter-pill { padding: 5px 14px; border-radius: 100px; font-size: 12px; font-family: var(--font-sans); cursor: pointer; border: 0.5px solid var(--color-border-secondary); background: none; color: var(--color-text-secondary); transition: all .15s; }
        .filter-pill.active { background: var(--color-background-secondary); color: var(--color-text-primary); border-color: var(--color-border-primary); font-weight: 500; }
        .toast-bar { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); padding: 10px 20px; border-radius: var(--border-radius-lg); font-size: 13px; font-weight: 500; z-index: 999; animation: fadeUp .25s ease; white-space: nowrap; }
        .content-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 14px; }
      `}</style>

      {/* Header */}
      <div className="page-anim" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 24, gap: 16 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 500, color: "var(--color-text-primary)" }}>Dashboard content</div>
          <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginTop: 3 }}>
            {loading ? "Loading…" : `${visibleCount} visible · ${hiddenCount} hidden · ${items.length} total`}
          </div>
        </div>
        <button onClick={() => { setEditing(null); setFormOpen(true); }} style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 18px", borderRadius: "var(--border-radius-md)", border: "none", background: "#0C447C", color: "#fff", fontSize: 13, fontWeight: 500, fontFamily: "var(--font-sans)", cursor: "pointer", whiteSpace: "nowrap" }}>
          + Add content
        </button>
      </div>

      {/* Summary row */}
      <div className="page-anim" style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 10, marginBottom: 24, animationDelay: "40ms" }}>
        {ALL_TYPES.map(t => {
          const cfg = TYPE_CONFIG[t];
          const count = items.filter(i => i.type === t).length;
          return (
            <div key={t} onClick={() => setTypeFilter(typeFilter === t ? "ALL" : t)} style={{
              padding: "12px 14px", borderRadius: "var(--border-radius-lg)", cursor: "pointer",
              border: typeFilter === t ? `1.5px solid ${cfg.accent}` : "0.5px solid var(--color-border-tertiary)",
              background: typeFilter === t ? cfg.bg : "var(--color-background-primary)",
              transition: "all .15s",
            }}>
              <div style={{ fontSize: 18, marginBottom: 6 }}>{cfg.icon}</div>
              <div style={{ fontSize: 20, fontWeight: 500, fontFamily: "var(--font-mono)", color: typeFilter === t ? cfg.text : "var(--color-text-primary)", marginBottom: 2 }}>{count}</div>
              <div style={{ fontSize: 11, color: typeFilter === t ? cfg.text : "var(--color-text-tertiary)", fontWeight: typeFilter === t ? 500 : 400 }}>{cfg.label}</div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="page-anim" style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20, flexWrap: "wrap", animationDelay: "80ms" }}>
        <button className={`filter-pill${typeFilter === "ALL" ? " active" : ""}`} onClick={() => setTypeFilter("ALL")}>All types</button>
        {ALL_TYPES.map(t => (
          <button key={t} className={`filter-pill${typeFilter === t ? " active" : ""}`} onClick={() => setTypeFilter(typeFilter === t ? "ALL" : t)}>
            {TYPE_CONFIG[t].icon} {TYPE_CONFIG[t].label}
          </button>
        ))}
        <div style={{ width: 1, height: 20, background: "var(--color-border-tertiary)", margin: "0 4px" }} />
        {(["all", "visible", "hidden"] as const).map(v => (
          <button key={v} className={`filter-pill${visFilter === v ? " active" : ""}`} onClick={() => setVisFilter(v)}>
            {v === "all" ? "All" : v === "visible" ? "Visible" : "Hidden"}
          </button>
        ))}
        {(typeFilter !== "ALL" || visFilter !== "all") && (
          <button onClick={() => { setTypeFilter("ALL"); setVisFilter("all"); }} style={{ fontSize: 12, color: "var(--color-text-danger)", background: "none", border: "none", cursor: "pointer", padding: "5px 8px", fontFamily: "var(--font-sans)" }}>Clear</button>
        )}
        <div style={{ marginLeft: "auto", fontSize: 12, color: "var(--color-text-tertiary)" }}>
          {filtered.length} item{filtered.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="content-grid">
          {[...Array(6)].map((_, i) => <div key={i} className="sk" style={{ height: 160 }} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ padding: "64px 24px", textAlign: "center" }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>📭</div>
          <div style={{ fontSize: 15, fontWeight: 500, color: "var(--color-text-secondary)", marginBottom: 6 }}>No content here yet</div>
          <div style={{ fontSize: 13, color: "var(--color-text-tertiary)", marginBottom: 20 }}>Add seminars, hackathons, placements and more</div>
          <button onClick={() => { setEditing(null); setFormOpen(true); }} style={{ padding: "9px 20px", borderRadius: "var(--border-radius-md)", border: "none", background: "#0C447C", color: "#fff", fontSize: 13, fontFamily: "var(--font-sans)", cursor: "pointer" }}>
            + Add first item
          </button>
        </div>
      ) : (
        <div className="content-grid page-anim" style={{ animationDelay: "120ms" }}>
          {filtered.map(item => (
            <ContentCard
              key={item.id}
              item={item}
              onEdit={() => { setEditing(item); setFormOpen(true); }}
              onToggle={() => toggleItem(item.id)}
              onDelete={() => setDeleteModal(item)}
            />
          ))}
        </div>
      )}

      {/* Form modal */}
      {formOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 200, overflowY: "auto" }}>
          <ContentForm
            initial={editing ?? undefined}
            onSave={editing ? data => updateItem(editing.id, data) : createItem}
            onClose={() => { setFormOpen(false); setEditing(null); }}
          />
        </div>
      )}

      {/* Delete confirm */}
      {deleteModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.45)", zIndex: 300, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
          <div style={{ background: "var(--color-background-primary)", borderRadius: "var(--border-radius-xl)", padding: 28, maxWidth: 380, width: "100%", border: "0.5px solid var(--color-border-secondary)" }}>
            <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 8 }}>Delete this item?</div>
            <div style={{ fontSize: 13, color: "var(--color-text-secondary)", marginBottom: 24, lineHeight: 1.5 }}>
              "<strong>{deleteModal.title}</strong>" will be permanently removed from the dashboard. This cannot be undone.
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={() => setDeleteModal(null)} style={{ flex: 1, padding: 10, borderRadius: "var(--border-radius-md)", border: "0.5px solid var(--color-border-secondary)", background: "none", fontSize: 13, fontFamily: "var(--font-sans)", cursor: "pointer", color: "var(--color-text-secondary)" }}>Cancel</button>
              <button onClick={() => deleteItem(deleteModal.id)} style={{ flex: 1, padding: 10, borderRadius: "var(--border-radius-md)", border: "none", background: "#A32D2D", color: "#fff", fontSize: 13, fontWeight: 500, fontFamily: "var(--font-sans)", cursor: "pointer" }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="toast-bar" style={{ background: toastKind === "ok" ? "#27500A" : "#791F1F", color: "#fff" }}>
          {toastKind === "ok" ? "✓" : "⚠"} {toast}
        </div>
      )}
    </>
  );
}
