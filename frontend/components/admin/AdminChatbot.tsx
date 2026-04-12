"use client";
import { useState, useRef, useEffect } from "react";
import { api, ChatMessage } from "@/lib/api";

export function AdminChatbot() {
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history, loading]);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg: ChatMessage = { role: "user", content: input };
    setHistory(h => [...h, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const { reply } = await api.chatbot.send(input, history);
      setHistory(h => [...h, { role: "assistant", content: reply }]);
    } catch (e: any) {
      setHistory(h => [...h, { role: "assistant", content: `Error: ${e.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        .chatbot-fab {
          position: fixed; bottom: 28px; right: 28px; z-index: 200;
          width: 52px; height: 52px; border-radius: 50%;
          background: linear-gradient(135deg,#2563eb,#0891b2);
          display: grid; place-items: center; cursor: pointer;
          box-shadow: 0 8px 24px rgba(37,99,235,0.35); border: none;
          font-size: 22px; transition: transform .2s;
        }
        .chatbot-fab:hover { transform: scale(1.08); }
        .chatbot-panel {
          position: fixed; bottom: 96px; right: 28px; z-index: 200;
          width: 380px; max-height: 560px; border-radius: 20px;
          background: #fff; border: 1px solid #e2e8f0;
          box-shadow: 0 20px 60px rgba(0,0,0,0.15);
          display: flex; flex-direction: column; overflow: hidden;
          animation: fadeUp 0.25s ease;
        }
        .chat-header {
          padding: 16px 20px; background: linear-gradient(135deg,#1e293b,#0f172a);
          display: flex; align-items: center; justify-content: space-between;
        }
        .chat-title { font-size: 14px; font-weight: 700; color: #fff; }
        .chat-sub { font-size: 11px; color: #60a5fa; margin-top: 1px; }
        .chat-close { background: rgba(255,255,255,0.1); border: none; color: #fff; width: 28px; height: 28px; border-radius: 50%; cursor: pointer; font-size: 16px; display: grid; place-items: center; }
        .chat-messages { flex: 1; overflow-y: auto; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
        .msg { max-width: 85%; padding: 10px 14px; border-radius: 14px; font-size: 13px; line-height: 1.5; }
        .msg.user { background: #2563eb; color: #fff; align-self: flex-end; border-radius: 14px 14px 4px 14px; }
        .msg.assistant { background: #f8fafc; color: #0f172a; align-self: flex-start; border: 1px solid #e2e8f0; border-radius: 14px 14px 14px 4px; white-space: pre-wrap; }
        .msg.typing { color: #94a3b8; font-style: italic; }
        .chat-input-row { padding: 12px 16px; border-top: 1px solid #f1f5f9; display: flex; gap: 8px; }
        .chat-input { flex: 1; border: 1px solid #e2e8f0; border-radius: 10px; padding: 8px 12px; font-size: 13px; font-family: inherit; outline: none; transition: border-color .15s; }
        .chat-input:focus { border-color: #2563eb; }
        .chat-send { background: #2563eb; border: none; color: #fff; width: 36px; height: 36px; border-radius: 10px; cursor: pointer; font-size: 16px; display: grid; place-items: center; transition: background .15s; flex-shrink: 0; }
        .chat-send:hover { background: #1d4ed8; }
        .chat-send:disabled { background: #94a3b8; cursor: not-allowed; }
        .chat-empty { text-align: center; color: #94a3b8; font-size: 13px; padding: 32px 16px; }
        .chat-suggestion { display: flex; flex-wrap: wrap; gap: 6px; padding: 0 16px 12px; }
        .sug-btn { font-size: 11px; padding: 5px 10px; border-radius: 100px; border: 1px solid #dbeafe; background: #eff6ff; color: #2563eb; cursor: pointer; transition: all .15s; }
        .sug-btn:hover { background: #2563eb; color: #fff; border-color: #2563eb; }
      `}</style>

      <button className="chatbot-fab" onClick={() => setOpen(o => !o)}>
        {open ? "✕" : "🤖"}
      </button>

      {open && (
        <div className="chatbot-panel">
          <div className="chat-header">
            <div>
              <div className="chat-title">AI Student Assistant</div>
              <div className="chat-sub">Ask anything about student data</div>
            </div>
            <button className="chat-close" onClick={() => setOpen(false)}>✕</button>
          </div>

          <div className="chat-messages">
            {history.length === 0 && (
              <div className="chat-empty">
                Ask me about students, CGPA, events, placements, and more.
              </div>
            )}
            {history.map((m, i) => (
              <div key={i} className={`msg ${m.role}`}>{m.content}</div>
            ))}
            {loading && <div className="msg assistant typing">Thinking…</div>}
            <div ref={bottomRef} />
          </div>

          {history.length === 0 && (
            <div className="chat-suggestion">
              {["CGPA above 8?", "Hackathon winners?", "Top skills?", "TE-IT students?"].map(s => (
                <button key={s} className="sug-btn" onClick={() => { setInput(s); }}>
                  {s}
                </button>
              ))}
            </div>
          )}

          <div className="chat-input-row">
            <input
              className="chat-input"
              placeholder="Ask about students…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && send()}
            />
            <button className="chat-send" onClick={send} disabled={loading || !input.trim()}>
              ↑
            </button>
          </div>
        </div>
      )}
    </>
  );
}
