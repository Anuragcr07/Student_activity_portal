"use client";

import { useState, useEffect, useRef, useCallback } from "react";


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
  formLink?: string;
  tags: string[];
  visible: boolean;
  createdAt: string;
}


const TYPE_CFG: Record<ContentType, { label: string; icon: string; accent: string; bg: string; text: string }> = {
  SEMINAR:      { label: "Seminar",      icon: "🎤", accent: "#185FA5", bg: "#E6F1FB", text: "#0C447C" },
  WEBINAR:      { label: "Webinar",      icon: "💻", accent: "#534AB7", bg: "#EEEDFE", text: "#3C3489" },
  HACKATHON:    { label: "Hackathon",    icon: "⚡", accent: "#854F0B", bg: "#FAEEDA", text: "#633806" },
  PLACEMENT:    { label: "Placement",    icon: "📈", accent: "#3B6D11", bg: "#EAF3DE", text: "#27500A" },
  FACULTY:      { label: "Faculty",      icon: "👨‍🏫", accent: "#0F6E56", bg: "#E1F5EE", text: "#085041" },
  ANNOUNCEMENT: { label: "Announcement", icon: "📢", accent: "#993C1D", bg: "#FAECE7", text: "#712B13" },
};
const ALL_TYPES = Object.keys(TYPE_CFG) as ContentType[];


function useToast() {
  const [state, setState] = useState<{ msg: string; kind: "ok" | "err" } | null>(null);
  const show = (msg: string, kind: "ok" | "err" = "ok") => {
    setState({ msg, kind });
    setTimeout(() => setState(null), 3000);
  };
  return { toast: state, show };
}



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

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button onClick={() => setOpen(!open)} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '18px', color: '#94a3b8' }}>⋯</button>
      {open && (
        <div style={{ position: "absolute", right: 0, top: 25, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, boxShadow: "0 4px 12px rgba(0,0,0,0.1)", zIndex: 10, minWidth: 140 }}>
          <button onClick={() => { onEdit(); setOpen(false); }} style={{ width: '100%', padding: '10px', textAlign: 'left', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px' }}>Edit</button>
          <button onClick={() => { onToggle(); setOpen(false); }} style={{ width: '100%', padding: '10px', textAlign: 'left', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px' }}>{visible ? "Hide" : "Show"}</button>
          <button onClick={() => { onDelete(); setOpen(false); }} style={{ width: '100%', padding: '10px', textAlign: 'left', border: 'none', background: 'none', cursor: 'pointer', fontSize: '13px', color: '#dc2626' }}>Delete</button>
        </div>
      )}
    </div>
  );
}

function ContentForm({ initial, onSave, onClose }: {
  initial?: Partial<ContentItem>; onSave: (data: any) => Promise<void>; onClose: () => void;
}) {
  const [formData, setFormData] = useState({
    type: initial?.type ?? "SEMINAR" as ContentType,
    title: initial?.title ?? "",
    subtitle: initial?.subtitle ?? "",
    body: initial?.body ?? "",
    date: initial?.date ? initial.date.slice(0, 10) : "",
    formLink: initial?.formLink ?? "",
    visible: initial?.visible ?? true,
    tags: initial?.tags ?? [] as string[],
  });
  const [tagInput, setTagInput] = useState("");

  const handleSave = async () => {
    if (!formData.title.trim()) return alert("Title is required");
    await onSave(formData);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 500, padding: '20px' }}>
      <div style={{ background: '#fff', padding: '30px', borderRadius: '20px', width: '100%', maxWidth: '500px', maxHeight: '90vh', overflowY: 'auto' }}>
        <h2 style={{ marginBottom: '20px' }}>{initial?.id ? "Edit Item" : "Create New Item"}</h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
          {ALL_TYPES.map(t => (
            <button key={t} onClick={() => setFormData({...formData, type: t})} style={{ padding: '6px 12px', borderRadius: '100px', fontSize: '12px', cursor: 'pointer', border: '1px solid #e2e8f0', background: formData.type === t ? TYPE_CFG[t].bg : '#fff', color: formData.type === t ? TYPE_CFG[t].text : '#64748b' }}>
              {TYPE_CFG[t].icon} {TYPE_CFG[t].label}
            </button>
          ))}
        </div>
        <input style={{ width: '100%', padding: '12px', marginBottom: '15px', borderRadius: '10px', border: '1px solid #e2e8f0' }} placeholder="Title" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
        <input style={{ width: '100%', padding: '12px', marginBottom: '15px', borderRadius: '10px', border: '1px solid #e2e8f0' }} placeholder="Subtitle (Speaker, Batch, etc)" value={formData.subtitle} onChange={e => setFormData({...formData, subtitle: e.target.value})} />
        {formData.type === 'HACKATHON' && (
          <input
            style={{ width: '100%', padding: '12px', marginBottom: '15px', borderRadius: '10px', border: '1px solid #e2e8f0' }}
            placeholder="Registration form URL"
            value={formData.formLink}
            onChange={e => setFormData({...formData, formLink: e.target.value})}
          />
        )}
        <textarea style={{ width: '100%', padding: '12px', marginBottom: '15px', borderRadius: '10px', border: '1px solid #e2e8f0', minHeight: '80px' }} placeholder="Body Content" value={formData.body} onChange={e => setFormData({...formData, body: e.target.value})} />
        <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <input type="date" style={{ flex: 1, padding: '12px', borderRadius: '10px', border: '1px solid #e2e8f0' }} value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
          <button onClick={() => setFormData({...formData, visible: !formData.visible})} style={{ flex: 1, padding: '12px', borderRadius: '10px', border: 'none', background: formData.visible ? '#dcfce7' : '#f1f5f9', color: formData.visible ? '#166534' : '#64748b', fontWeight: 700 }}>{formData.visible ? "Public" : "Hidden"}</button>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={handleSave} style={{ flex: 2, padding: '14px', borderRadius: '12px', border: 'none', background: '#0c1a2e', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Save Changes</button>
          <button onClick={onClose} style={{ flex: 1, padding: '14px', borderRadius: '12px', border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer' }}>Cancel</button>
        </div>
      </div>
    </div>
  );
}


export default function DashboardContentPage() {
  const [items, setItems] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeType, setActiveType] = useState<ContentType | "ALL">("ALL");
  const [visFilter, setVisFilter] = useState<VisFilter>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ContentItem | null>(null);
  const { toast, show: showToast } = useToast();

  const token = () => localStorage.getItem("token") || "";

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const r = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/content/all`, {
        headers: { Authorization: `Bearer ${token()}` },
      });
      const data = await r.json();
      
      
      if (Array.isArray(data)) {
        setItems(data);
      } else {
        console.error("API Error Response:", data);
        setItems([]);
        if (data.message) showToast(data.message, "err");
      }
    } catch (e) {
      setItems([]);
      showToast("Network Error", "err");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchItems(); }, [fetchItems]);

  const onSave = async (data: any) => {
    const url = editing ? `/content/${editing.id}` : `/content`;
    const method = editing ? "PATCH" : "POST";
    const r = await fetch(`${process.env.NEXT_PUBLIC_API_URL}${url}`, {
      method,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token()}` },
      body: JSON.stringify(data),
    });
    if (r.ok) {
      showToast("Saved successfully");
      setFormOpen(false);
      fetchItems();
    } else {
      showToast("Failed to save", "err");
    }
  };

  const toggleItem = async (id: string) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/content/${id}/toggle`, {
      method: "PATCH", headers: { Authorization: `Bearer ${token()}` },
    });
    fetchItems();
  };

  const deleteItem = async (id: string) => {
    if (!confirm("Are you sure?")) return;
    const r = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/content/${id}`, {
      method: "DELETE", headers: { Authorization: `Bearer ${token()}` },
    });
    if (r.ok) { showToast("Deleted"); fetchItems(); }
  };

  
  const safeItems = Array.isArray(items) ? items : [];
  const filtered = safeItems.filter(it => {
    if (activeType !== "ALL" && it.type !== activeType) return false;
    if (visFilter === "visible" && !it.visible) return false;
    if (visFilter === "hidden" && it.visible) return false;
    return true;
  });

  return (
    <>
      <div style={{ padding: '30px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 800 }}>Manage Portal Content</h1>
            <p style={{ color: '#64748b', fontSize: '14px' }}>Control what appears on the student dashboard</p>
          </div>
          <button onClick={() => { setEditing(null); setFormOpen(true); }} style={{ padding: '12px 24px', borderRadius: '12px', border: 'none', background: '#0c1a2e', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>+ Add Item</button>
        </div>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '25px', overflowX: 'auto', paddingBottom: '10px' }}>
          <button onClick={() => setActiveType("ALL")} style={{ padding: '8px 16px', borderRadius: '100px', border: '1px solid #e2e8f0', background: activeType === 'ALL' ? '#0c1a2e' : '#fff', color: activeType === 'ALL' ? '#fff' : '#64748b', cursor: 'pointer' }}>All</button>
          {ALL_TYPES.map(t => (
            <button key={t} onClick={() => setActiveType(t)} style={{ padding: '8px 16px', borderRadius: '100px', border: '1px solid #e2e8f0', background: activeType === t ? TYPE_CFG[t].bg : '#fff', color: activeType === t ? TYPE_CFG[t].text : '#64748b', cursor: 'pointer', whiteSpace: 'nowrap' }}>
              {TYPE_CFG[t].icon} {TYPE_CFG[t].label}
            </button>
          ))}
        </div>

        {loading ? (
          <p>Syncing with database...</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
            {filtered.map(item => (
              <div key={item.id} style={{ background: '#fff', borderRadius: '16px', border: '1px solid #e2e8f0', padding: '20px', position: 'relative', opacity: item.visible ? 1 : 0.6 }}>
                <div style={{ height: '4px', background: TYPE_CFG[item.type].accent, position: 'absolute', top: 0, left: 0, right: 0, borderRadius: '16px 16px 0 0' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                  <span style={{ fontSize: '10px', fontWeight: 800, padding: '4px 10px', borderRadius: '6px', background: TYPE_CFG[item.type].bg, color: TYPE_CFG[item.type].text }}>{TYPE_CFG[item.type].label}</span>
                  <CardMenu visible={item.visible} onEdit={() => { setEditing(item); setFormOpen(true); }} onToggle={() => toggleItem(item.id)} onDelete={() => deleteItem(item.id)} />
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '5px' }}>{item.title}</h3>
                <p style={{ fontSize: '13px', color: '#64748b' }}>{item.subtitle}</p>
                {item.formLink && (
                  <a href={item.formLink} target="_blank" rel="noreferrer" style={{ display: 'block', fontSize: '12px', color: '#2563eb', marginBottom: '8px' }}>
                    Registration link →
                  </a>
                )}
                <div style={{ marginTop: '15px', borderTop: '1px solid #f1f5f9', paddingTop: '10px', fontSize: '11px', color: '#94a3b8' }}>
                  {item.date && `📅 ${new Date(item.date).toLocaleDateString()}`}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {formOpen && <ContentForm initial={editing || undefined} onSave={onSave} onClose={() => setFormOpen(false)} />}
      
      {toast && (
        <div style={{ position: 'fixed', bottom: '20px', left: '50%', transform: 'translateX(-50%)', background: toast.kind === 'ok' ? '#0c1a2e' : '#dc2626', color: '#fff', padding: '12px 24px', borderRadius: '12px', zIndex: 1000, boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
          {toast.msg}
        </div>
      )}
    </>
  );
}