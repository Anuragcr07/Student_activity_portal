"use client";
import { useEffect, useState, useCallback } from "react";

const getAuthToken = () => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token") || localStorage.getItem("auth_token");
};

const getApiUrl = () => {
  return process.env.NEXT_PUBLIC_API_URL || "";
};

interface JoinRequest {
  id: string;
  name: string;
  email: string;
  rollNo: string;
  branch: string;
  year: string;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
  rejectionReason?: string;
}

export default function RequestsPage() {
  const [requests, setRequests] = useState<JoinRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"pending" | "approved" | "rejected" | "all">("all");
  const [processing, setProcessing] = useState<string | null>(null);
  const [rejectModal, setRejectModal] = useState<{ id: string; name: string } | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [toast, setToast] = useState("");

  const fetchRequests = useCallback(() => {
    setLoading(true);
    const qs = filter !== "all" ? `?status=${filter}` : "";
    const token = getAuthToken();
    const baseUrl = getApiUrl();

    if (!token || !baseUrl) {
      setLoading(false);
      setRequests([]);
      showToast("Missing auth token or API URL.");
      return;
    }
    
    fetch(`${baseUrl}/requests${qs}`, {
      headers: { 
        Authorization: `Bearer ${token}`
      },
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to load requests");
        return data;
      })
      .then(data => {
        if (Array.isArray(data)) {
          setRequests(data);
        } else {
          setRequests([]);
        }
      })
      .catch(err => {
        console.error("Fetch error:", err);
        showToast(`⚠ ${err.message}`);
        setRequests([]);
      })
      .finally(() => setLoading(false));
  }, [filter]);

  useEffect(() => { fetchRequests(); }, [fetchRequests]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3500);
  };

 
  const approve = (id: string) => {
    const baseUrl = getApiUrl();
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status: "approved" } : r));
    showToast("✓ Approving student... (Email sending in background)");

    fetch(`${baseUrl}/requests/${id}/approve`, {
      method: "POST",
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    }).then(res => {
      if (!res.ok) {
        showToast("⚠ Approval error. Refreshing list...");
        fetchRequests(); 
      }
    });
  };

  
  const reject = () => {
    if (!rejectModal) return;
    const targetId = rejectModal.id;
    const baseUrl = getApiUrl();

    setRequests(prev => prev.map(r => r.id === targetId ? { ...r, status: "rejected", rejectionReason: rejectReason } : r));
    setRejectModal(null);
    showToast("Request rejected");

    fetch(`${baseUrl}/requests/${targetId}/reject`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json", 
        Authorization: `Bearer ${localStorage.getItem("token")}` 
      },
      body: JSON.stringify({ reason: rejectReason }),
    }).then(res => {
      if (!res.ok) {
        showToast("⚠ Reject failed on server. Refreshing...");
        fetchRequests();
      }
    });
    
    setRejectReason("");
  };

  const safeRequests = Array.isArray(requests) ? requests : [];
  const pendingCount = safeRequests.filter(r => r.status === "pending").length;
  const shown = filter === "all" ? safeRequests : safeRequests.filter(r => r.status === filter);

  return (
    <>
      <style>{`
        .req-tabs { display: flex; gap: 8px; margin-bottom: 24px; flex-wrap: wrap; }
        .req-tab { padding: 10px 20px; border-radius: 12px; border: 1.5px solid #e2e8f0; background: #fff; font-size: 13px; font-weight: 700; font-family: 'Sora',sans-serif; cursor: pointer; transition: all .2s; color: #64748b; }
        .req-tab.active { background: #2563eb; color: #fff; border-color: #2563eb; }
        .req-tab.pending-tab.active { background: #d97706; border-color: #d97706; }

        .req-list { display: flex; flex-direction: column; gap: 12px; }
        .req-card { background: #fff; border-radius: 20px; padding: 24px; border: 1px solid #f1f5f9; display: grid; grid-template-columns: auto 1fr auto; gap: 20px; align-items: center; transition: transform .2s; }
        .req-card:hover { transform: translateY(-2px); box-shadow: 0 4px 20px rgba(0,0,0,0.05); }
        .req-card.pending { border-left: 4px solid #d97706; }
        .req-card.approved { border-left: 4px solid #059669; }
        .req-card.rejected { border-left: 4px solid #ef4444; opacity: 0.8; }

        .req-av { width: 48px; height: 48px; border-radius: 50%; display: grid; place-items: center; font-size: 15px; font-weight: 800; color: #fff; font-family: 'DM Mono',monospace; flex-shrink: 0; }
        .req-name { font-size: 16px; font-weight: 800; color: #0f172a; margin-bottom: 4px; }
        .req-meta { font-size: 12px; color: #64748b; display: flex; flex-wrap: wrap; gap: 12px; }
        .req-status { padding: 4px 10px; border-radius: 6px; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; }
        .req-status.pending { background: #fffbeb; color: #92400e; }
        .req-status.approved { background: #dcfce7; color: #166534; }
        .req-status.rejected { background: #fef2f2; color: #991b1b; }

        .btn-approve { padding: 10px 20px; border-radius: 10px; border: none; background: #059669; color: #fff; font-size: 12px; font-weight: 700; cursor: pointer; transition: 0.2s; }
        .btn-approve:hover { background: #047857; }
        .btn-approve:disabled { opacity: 0.6; cursor: not-allowed; }

        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 200; display: flex; align-items: center; justify-content: center; backdrop-filter: blur(4px); }
        .modal { background: #fff; border-radius: 20px; padding: 32px; width: 100%; max-width: 440px; box-shadow: 0 20px 60px rgba(0,0,0,0.2); }
        .toast { position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%); background: #1e293b; color: #fff; padding: 12px 24px; border-radius: 12px; font-size: 14px; font-weight: 600; z-index: 1000; box-shadow: 0 10px 40px rgba(0,0,0,0.3); }

        .pending-banner { background: #fffbeb; border: 1px solid #fde68a; border-radius: 16px; padding: 16px 20px; margin-bottom: 24px; display: flex; align-items: center; gap: 15px; }
      `}</style>

      {pendingCount > 0 && (
        <div className="pending-banner">
          <span style={{ fontSize: 28 }}>📩</span>
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: "#92400e" }}>
              {pendingCount} new request{pendingCount > 1 ? "s" : ""} awaiting review
            </div>
            <div style={{ fontSize: 12, color: "#b45309" }}>Approved students will receive an email to set their password.</div>
          </div>
        </div>
      )}

      <div className="req-tabs">
        {(["pending", "approved", "rejected", "all"] as const).map(s => (
          <button key={s} className={`req-tab${s === "pending" ? " pending-tab" : ""}${filter === s ? " active" : ""}`} onClick={() => setFilter(s)}>
            {s.toUpperCase()} {s === "pending" && pendingCount > 0 && `(${pendingCount})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: 60, color: "#94a3b8", fontWeight: 600 }}>Fetching latest requests...</div>
      ) : shown.length === 0 ? (
        <div style={{ textAlign: "center", padding: 80, color: "#94a3b8" }}>
          <div style={{ fontSize: 50, marginBottom: 15 }}>{filter === "pending" ? "✨" : "📂"}</div>
          <div style={{ fontWeight: 700, color: "#475569" }}>No {filter} requests found.</div>
        </div>
      ) : (
        <div className="req-list">
          {shown.map(req => (
            <div key={req.id} className={`req-card ${req.status}`}>
              <div className="req-av" style={{ background: req.status === "approved" ? "#059669" : req.status === "rejected" ? "#ef4444" : "#d97706" }}>
                {req.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="req-name">{req.name}</div>
                <div className="req-meta">
                  <span>{req.email}</span> • <span>{req.rollNo}</span> • <span>{req.year}</span>
                </div>
                <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 6 }}>Requested on: {new Date(req.createdAt).toLocaleDateString("en-IN")}</div>
                {req.status === "rejected" && req.rejectionReason && (
                  <div style={{ marginTop: 10, padding: "8px 12px", background: "#fef2f2", borderRadius: "8px", fontSize: "11px", color: "#b91c1c", border: "1px solid #fee2e2" }}>
                    <b>Reason:</b> {req.rejectionReason}
                  </div>
                )}
              </div>
              <div style={{ textAlign: "right" }}>
                <div className={`req-status ${req.status}`}>{req.status}</div>
                {req.status === "pending" && (
                  <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                    <button className="btn-approve" onClick={() => approve(req.id)}>
                      Approve
                    </button>
                    <button 
                      onClick={() => setRejectModal({ id: req.id, name: req.name })} 
                      style={{ padding: '10px', borderRadius: '10px', border: '1.5px solid #e2e8f0', background: '#fff', fontSize: '12px', cursor: 'pointer' }}
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {rejectModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setRejectModal(null)}>
          <div className="modal">
            <h3 style={{ fontSize: 20, fontWeight: 800, marginBottom: 10 }}>Reject Request</h3>
            <p style={{ fontSize: 13, color: "#64748b", marginBottom: 20 }}>Rejecting request from <b>{rejectModal.name}</b>. This cannot be undone.</p>
            <textarea 
              style={{ width: '100%', height: '100px', padding: '12px', borderRadius: '12px', border: '1.5px solid #e2e8f0', outline: 'none', fontSize: '14px' }} 
              placeholder="Provide a reason for the student (optional)..." 
              value={rejectReason} 
              onChange={e => setRejectReason(e.target.value)} 
            />
            <div style={{ display: "flex", gap: 10, marginTop: 25 }}>
              <button 
                style={{ flex: 1, padding: 14, borderRadius: 12, border: "none", background: "#ef4444", color: "#fff", fontWeight: 700, cursor: "pointer" }} 
                onClick={reject}
              >
                Confirm Reject
              </button>
              <button 
                style={{ flex: 1, padding: 14, borderRadius: 12, border: "1.5px solid #e2e8f0", background: "#fff", fontWeight: 700, cursor: "pointer" }} 
                onClick={() => setRejectModal(null)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}