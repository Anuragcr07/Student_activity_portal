"use client";
import { useState } from "react";

declare const process: {
  env: {
    NEXT_PUBLIC_CHATBOT_URL?: string;
  };
};

export default function SimpleChatbot() {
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
      const res = await fetch(`${process.env.NEXT_PUBLIC_CHATBOT_URL}/ask`, {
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

      const data = await res.json();

      const botReply = {
        role: "assistant",
        text: data.answer || "No response",
      };

      setMessages((prev) => [...prev, botReply]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Error connecting to server." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: "600px",
        margin: "40px auto",
        border: "1px solid #e2e8f0",
        borderRadius: "12px",
        display: "flex",
        flexDirection: "column",
        height: "70vh",
      }}
    >
      {}
      <div
        style={{
          flex: 1,
          padding: "16px",
          overflowY: "auto",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
        }}
      >
        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              alignSelf: msg.role === "user" ? "flex-end" : "flex-start",
              background: msg.role === "user" ? "#0c1a2e" : "#f1f5f9",
              color: msg.role === "user" ? "#fff" : "#000",
              padding: "10px 14px",
              borderRadius: "12px",
              maxWidth: "70%",
            }}
          >
            {msg.text}
          </div>
        ))}

        {loading && (
          <div style={{ fontSize: "12px", color: "#64748b" }}>
            Thinking...
          </div>
        )}
      </div>

      {}
      <div
        style={{
          display: "flex",
          borderTop: "1px solid #e2e8f0",
          padding: "10px",
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          style={{
            flex: 1,
            padding: "10px",
            borderRadius: "8px",
            border: "1px solid #cbd5e1",
          }}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button
          onClick={sendMessage}
          disabled={loading}
          style={{
            marginLeft: "10px",
            padding: "10px 16px",
            border: "none",
            borderRadius: "8px",
            background: "#185fa5",
            color: "#fff",
            cursor: "pointer",
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}