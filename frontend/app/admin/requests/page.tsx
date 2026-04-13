"use client";
import { useEffect, useState } from "react";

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
  const [filter, setFilter] = useState<"pending" | "approved" | "rejected" | "all">("pending");
  const [processing, setProcessing] = useState<string | null>(null);
  const [rejectModal, setRejectModal] = useState<{ id: string; name: string } | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [toast, setToast] = useState("");

  const fetchRequests = () => {
    const qs = filter !== "all" ? `?status=${filter}` : "";
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/requests${qs}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
    })
      .then(r => r.json())
      .then(setRequests)
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchRequests(); }, [filter]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const approve = async (id: string) => {
    setProcessing(id);
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/requests/${id}/approve`, {
      method: "POST",
      headers: { Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
    });
    showToast("✓ Request approved — login link sent to student");
    setProcessing(null);
    fetchRequests();
  };

  const reject = async () => {
    if (!rejectModal) return;
    setProcessing(rejectModal.id);
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/requests/${rejectModal.id}/reject`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("auth_token")}` },
      body: JSON.stringify({ reason: rejectReason }),
    });
    showToast("Request rejected");
    setRejectModal(null);
    setRejectReason("");
    setProcessing(null);
    fetchRequests();
  };

  const pending = requests.filter(r => r.status === "pending");
  const shown = filter === "all" ? requests : requests.filter(r => r.status === filter);

  return (
    <>
      <style>{`
        .req-tabs { display: flex; gap: 6px; margin-bottom: 24px; flex-wrap: wrap; }
        .req-tab { padding: 8px 18px; border-radius: 10px; border: 1.5px solid #e2e8f0; background: #fff; font-size: 13px; font-weight: 600; font-family: 'Sora',sans-serif; cursor: pointer; transition: all .15s; color: #64748b; }
        .req-tab:hover { border-color: #94a3b8; }
        .req-tab.active { background: #2563eb; color: #fff; border-color: #2563eb; }
        .req-tab.pending-tab.active { background: #d97706; border-color: #d97706; }

        .req-empty { text-align: center; padding: 64px 24px; color: #94a3b8; }
        .req-empty-icon { font-size: 40px; margin-bottom: 12px; }
        .req-empty-title { font-size: 15px; font-weight: 600; color: #475569; }

        .req-list { display: flex; flex-direction: column; gap: 12px; }
        .req-card { background: #fff; border-radius: 18px; padding: 22px 24px; border: 1px solid #f1f5f9; display: grid; grid-template-columns: auto 1fr auto; gap: 18px; align-items: center; transition: all .2s; }
        .req-card.pending { border-left: 3px solid #d97706; }
        .req-card.approved { border-left: 3px solid #059669; }
        .req-card.rejected { border-left: 3px solid #ef4444; opacity: 0.75; }
        .req-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.06); }

        .req-av { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; font-size: 14px; font-weight: 700; color: #fff; font-family: 'DM Mono',monospace; flex-shrink: 0; }
        .req-name { font-size: 15px; font-weight: 700; color: #0f172a; margin-bottom: 2px; }
        .req-meta { font-size: 12px; color: #64748b; display: flex; flex-wrap: wrap; gap: 12px; }
        .req-meta-item { display: flex; align-items: center; gap: 4px; }
        .req-meta-label { color: #94a3b8; }
        .req-date { font-size: 11px; color: #94a3b8; margin-top: 6px; }

        .req-status { padding: 4px 10px; border-radius: 6px; font-size: 10px; font-weight: 700; letter-spacing: 0.5px; text-transform: uppercase; display: inline-block; margin-bottom: 10px; }
        .req-status.pending { background: #fef3c7; color: #92400e; }
        .req-status.approved { background: #dcfce7; color: #166534; }
        .req-status.rejected { background: #fee2e2; color: #991b1b; }

        .req-actions { display: flex; flex-direction: column; gap: 8px; }
        .btn-approve { padding: 8px 20px; border-radius: 10px; border: none; background: #059669; color: #fff; font-size: 12px; font-weight: 700; font-family: 'Sora',sans-serif; cursor: pointer; transition: all .15s; white-space: nowrap; }
        .btn-approve:hover { background: #047857; }
        .btn-approve:disabled { opacity: 0.6; cursor: not-allowed; }
        .btn-reject { padding: 8px 20px; border-radius: 10px; border: 1.5px solid #fca5a5; background: #fff; color: #dc2626; font-size: 12px; font-weight: 700; font-family: 'Sora',sans-serif; cursor: pointer; transition: all .15s; }
        .btn-reject:hover { background: #fef2f2; }

        .req-reason { margin-top: 8px; padding: 8px 12px; background: #fef2f2; border-radius: 8px; font-size: 11px; color: #dc2626; }

        /* Modal */
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); z-index: 200; display: flex; align-items: center; justify-content: center; padding: 24px; backdrop-filter: blur(4px); }
        .modal { background: #fff; border-radius: 20px; padding: 32px; width: 100%; max-width: 440px; box-shadow: 0 20px 60px rgba(0,0,0,0.15); }
        .modal-title { font-size: 18px; font-weight: 800; margin-bottom: 6px; }
        .modal-sub { font-size: 13px; color: #64748b; margin-bottom: 24px; }
        .modal-label { font-size: 12px; font-weight: 700; color: #374151; margin-bottom: 6px; }
        .modal-textarea { width: 100%; padding: 10px 14px; border: 1.5px solid #e2e8f0; border-radius: 10px; font-size: 13px; font-family: 'Sora',sans-serif; outline: none; resize: vertical; min-height: 90px; transition: border-color .15s; }
        .modal-textarea:focus { border-color: #ef4444; }
        .modal-actions { display: flex; gap: 10px; margin-top: 20px; }
        .modal-cancel { flex: 1; padding: 11px; border-radius: 10px; border: 1.5px solid #e2e8f0; background: #fff; font-size: 13px; font-weight: 600; font-family: 'Sora',sans-serif; cursor: pointer; }
        .modal-confirm { flex: 1; padding: 11px; border-radius: 10px; border: none; background: #ef4444; color: #fff; font-size: 13px; font-weight: 700; font-family: 'Sora',sans-serif; cursor: pointer; }

        /* Toast */
        .toast { position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%); background: #0f172a; color: #fff; padding: 12px 24px; border-radius: 12px; font-size: 13px; font-weight: 600; z-index: 300; animation: fadeUp .3s ease; box-shadow: 0 8px 24px rgba(0,0,0,0.2); }
        @keyframes fadeUp { from { opacity:0; transform: translateX(-50%) translateY(12px); } to { opacity:1; transform: translateX(-50%) translateY(0); } }

        .pending-banner { background: linear-gradient(135deg,#fffbeb,#fef3c7); border: 1px solid #fde68a; border-radius: 14px; padding: 16px 20px; margin-bottom: 24px; display: flex; align-items: center; gap: 12px; }
        .pending-banner-text { font-size: 13px; font-weight: 600; color: #92400e; }
        .pending-banner-sub { font-size: 12px; color: #b45309; }
      `}</style>

      {pending.length > 0 && (
        <div className="pending-banner">
          <span style={{ fontSize: 24 }}>🕐</span>
          <div>
            <div className="pending-banner-text">{pending.length} student{pending.length > 1 ? "s are" : " is"} waiting for approval</div>
            <div className="pending-banner-sub">Review and approve to send them their login link</div>
          </div>
        </div>
      )}

      <div className="req-tabs">
        {(["pending", "approved", "rejected", "all"] as const).map(s => (
          <button key={s} className={`req-tab${s === "pending" ? " pending-tab" : ""}${filter === s ? " active" : ""}`} onClick={() => setFilter(s)}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
            {s === "pending" && pending.length > 0 && ` (${pending.length})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {[...Array(3)].map((_, i) => <div key={i} style={{ height: 100, background: "linear-gradient(90deg,#f1f5f9 25%,#e2e8f0 50%,#f1f5f9 75%)", backgroundSize: "200%", animation: "shimmer 1.5s infinite", borderRadius: 18 }} />)}
        </div>
      ) : shown.length === 0 ? (
        <div className="req-empty">
          <div className="req-empty-icon">{filter === "pending" ? "🎉" : "📭"}</div>
          <div className="req-empty-title">{filter === "pending" ? "No pending requests — you're all caught up!" : `No ${filter} requests`}</div>
        </div>
      ) : (
        <div className="req-list">
          {shown.map(req => (
            <div key={req.id} className={`req-card ${req.status}`}>
              <div className="req-av" style={{ background: req.status === "approved" ? "linear-gradient(135deg,#059669,#0891b2)" : req.status === "rejected" ? "#ef4444" : "linear-gradient(135deg,#d97706,#f59e0b)" }}>
                {req.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="req-name">{req.name}</div>
                <div className="req-meta">
                  <span className="req-meta-item"><span className="req-meta-label">Email:</span> {req.email}</span>
                  <span className="req-meta-item"><span className="req-meta-label">Roll:</span> {req.rollNo}</span>
                  <span className="req-meta-item"><span className="req-meta-label">Branch:</span> {req.branch}</span>
                  <span className="req-meta-item"><span className="req-meta-label">Year:</span> {req.year}</span>
                </div>
                <div className="req-date">Requested: {new Date(req.createdAt).toLocaleString("en-IN")}</div>
                {req.status === "rejected" && req.rejectionReason && (
                  <div className="req-reason">Reason: {req.rejectionReason}</div>
                )}
              </div>
              <div className="req-actions">
                <div className={`req-status ${req.status}`}>{req.status}</div>
                {req.status === "pending" && (
                  <>
                    <button className="btn-approve" disabled={processing === req.id} onClick={() => approve(req.id)}>
                      {processing === req.id ? "…" : "✓ Approve"}
                    </button>
                    <button className="btn-reject" onClick={() => setRejectModal({ id: req.id, name: req.name })}>
                      ✕ Reject
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reject Modal */}
      {rejectModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setRejectModal(null)}>
          <div className="modal">
            <div className="modal-title">Reject Request</div>
            <div className="modal-sub">You are rejecting <strong>{rejectModal.name}</strong>'s join request. An email will be sent to notify them.</div>
            <div className="modal-label">Reason (optional)</div>
            <textarea className="modal-textarea" value={rejectReason} onChange={e => setRejectReason(e.target.value)} placeholder="e.g. Incorrect details provided. Please re-register with your correct roll number." />
            <div className="modal-actions">
              <button className="modal-cancel" onClick={() => { setRejectModal(null); setRejectReason(""); }}>Cancel</button>
              <button className="modal-confirm" onClick={reject}>Reject & Notify</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </>
  );
}
