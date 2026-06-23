"use client";
import { useState } from "react";

export default function ChatbotPage() {
  const [messages, setMessages] = useState([
    { role: "assistant", text: "Hi! How can I help you?" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { role: "user", text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      // Added fallback URL to prevent build errors if env is missing
      const chatbotBaseUrl = process.env.NEXT_PUBLIC_CHATBOT_URL || "http://localhost:8000";
      
      const res = await fetch(`${chatbotBaseUrl}/ask`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: userMessage.text,
          role: "admin",
          professor_id: "PROF01", 
        }),
      });

      if (!res.ok) throw new Error("Server responded with an error");

      const data = await res.json();
      const botReply = {
        role: "assistant",
        text: data.answer || "No response received.",
      };

      setMessages((prev) => [...prev, botReply]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Error connecting to chatbot server." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: "600px", margin: "40px auto", border: "1px solid #e2e8f0", borderRadius: "12px", display: "flex", flexDirection: "column", height: "70vh", background: "#fff" }}>
      <div style={{ flex: 1, padding: "16px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "10px" }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ alignSelf: msg.role === "user" ? "flex-end" : "flex-start", background: msg.role === "user" ? "#185fa5" : "#f1f5f9", color: msg.role === "user" ? "#fff" : "#0f172a", padding: "10px 14px", borderRadius: "12px", maxWidth: "80%", fontSize: "14px", lineHeight: "1.5" }}>
            {msg.text}
          </div>
        ))}
        {loading && <div style={{ fontSize: "12px", color: "#64748b", fontStyle: "italic" }}>Thinking...</div>}
      </div>

      <div style={{ display: "flex", borderTop: "1px solid #e2e8f0", padding: "15px", gap: "10px" }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your question..."
          style={{ flex: 1, padding: "10px 14px", borderRadius: "8px", border: "1px solid #cbd5e1", outline: "none", fontSize: "14px" }}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button
          onClick={sendMessage}
          disabled={loading}
          style={{ padding: "10px 20px", border: "none", borderRadius: "8px", background: loading ? "#94a3b8" : "#185fa5", color: "#fff", cursor: loading ? "not-allowed" : "pointer", fontWeight: "bold" }}
        >
          Send
        </button>
      </div>
    </div>
  );
}