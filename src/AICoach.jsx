import { useEffect, useRef, useState } from "react";
import Navigation from "./Navigation";

const API_BASE = "http://localhost:5001";

function loadSavedMessages(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function AICoach({ userId, onNavigate }) {
  const storageKey = userId ? `ai_coach_chat_${userId}` : "ai_coach_chat_guest";
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState(() => loadSavedMessages(storageKey));
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  // Sync saved chat history from the backend when a user is logged in
  useEffect(() => {
    if (!userId) return;
    let active = true;

    fetch(`${API_BASE}/ai-coach/history/${userId}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && Array.isArray(data?.messages) && data.messages.length > 0) {
          setMessages(data.messages);
        }
      })
      .catch((error) => {
        console.error("Failed to load chat history:", error);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  // Persist non-error messages locally so chat survives navigation and refresh
  useEffect(() => {
    try {
      const clean = messages.filter((msg) => !msg.isError);
      localStorage.setItem(storageKey, JSON.stringify(clean));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages, storageKey]);

  // Keep latest message visible
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async () => {
    const userMessage = message.trim();
    if (!userMessage || loading) return;

    const history = messages
      .filter((msg) => !msg.isError)
      .map(({ role, text }) => ({ role, text }));

    setMessages((prev) => [...prev, { role: "user", text: userMessage }]);
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API_BASE}/ai-coach`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: userMessage,
          history,
          userId
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "AI Coach failed");
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.reply }
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Sorry, something went wrong. Please try again.",
          isError: true
        }
      ]);
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = async () => {
    setMessages([]);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage errors
    }

    if (userId) {
      try {
        await fetch(`${API_BASE}/ai-coach/history/${userId}`, {
          method: "DELETE"
        });
      } catch (error) {
        console.error("Failed to clear chat history:", error);
      }
    }
  };

  return (
    <div className="ai-coach">
      <div className="ai-top-navigation">
        <div className="brand">⚡ Code pro</div>
        <Navigation activePage="ai-coach" onNavigate={onNavigate} />
      </div>

      <style>{`
        .ai-coach {
          min-height: 100vh;
          background: #0b0b0b;
          color: white;
          padding: 30px;
          font-family: Arial, sans-serif;
        }
        .ai-top-navigation {
          display: flex;
          justify-content: space-between;
          align-items: center;
          height: 65px;
          margin: -30px -30px 30px;
          padding: 0 35px;
          background: #1c1c1f;
          border-bottom: 1px solid #303034;
          position: sticky;
          top: 0;
          z-index: 10;
        }
        .ai-header {
          border-bottom: 1px solid #d4af37;
          padding-bottom: 20px;
        }
        .ai-header h1 {
          color: #d4af37;
          margin: 0;
        }
        .ai-subtitle {
          color: #aaa;
          margin-top: 8px;
        }
        .ai-chat {
          max-width: 950px;
          margin: 35px auto;
          background: #171717;
          border: 1px solid #333;
          border-radius: 12px;
          height: 65vh;
          display: flex;
          flex-direction: column;
        }
        .ai-chat-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          border-bottom: 1px solid #333;
          color: #d4af37;
          font-weight: bold;
        }
        .ai-clear-btn {
          background: transparent;
          color: #aaa;
          border: 1px solid #444;
          border-radius: 6px;
          padding: 5px 12px;
          font-size: 13px;
          cursor: pointer;
        }
        .ai-clear-btn:hover {
          color: #d4af37;
          border-color: #d4af37;
        }
        .ai-messages {
          flex: 1;
          padding: 25px;
          overflow-y: auto;
        }
        .ai-welcome {
          text-align: center;
          margin-top: 70px;
        }
        .ai-welcome h2 {
          color: #d4af37;
        }
        .ai-welcome p {
          color: #aaa;
        }
        .ai-message {
          padding: 14px 18px;
          border-radius: 10px;
          margin-bottom: 15px;
          max-width: 80%;
          line-height: 1.5;
          white-space: pre-wrap;
          background: #222;
        }
        .ai-user {
          background: #3b3218;
          border: 1px solid #d4af37;
          margin-left: auto;
        }
        .ai-status {
          color: #aaa;
          font-style: italic;
        }
        .ai-input-area {
          display: flex;
          gap: 12px;
          padding: 20px;
          border-top: 1px solid #333;
        }
        .ai-input-area input {
          flex: 1;
          min-width: 0;
          padding: 14px;
          background: #252525;
          border: 1px solid #444;
          border-radius: 7px;
          color: white;
          outline: none;
        }
        .ai-input-area button {
          background: #d4af37;
          color: black;
          border: none;
          border-radius: 7px;
          padding: 12px 25px;
          font-weight: bold;
          cursor: pointer;
        }
        .ai-input-area button:hover:not(:disabled) {
          background: #f0cc55;
        }
        .ai-input-area button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      `}</style>

      <div className="ai-header">
        <h1>🤖 AI Coach</h1>
        <p className="ai-subtitle">Your personal DSA learning assistant</p>
      </div>

      <div className="ai-chat">
        <div className="ai-chat-header">
          <span>Code Pro AI Assistant</span>
          {messages.length > 0 && (
            <button type="button" className="ai-clear-btn" onClick={clearChat}>
              Clear Chat
            </button>
          )}
        </div>

        <div className="ai-messages">
          {messages.length === 0 ? (
            <div className="ai-welcome">
              <h2>How can I help you today?</h2>
              <p>
                Ask doubts, understand algorithms, get hints
                and improve your coding skills.
              </p>
            </div>
          ) : (
            messages.map((msg, index) => (
              <div
                key={index}
                className={`ai-message ${msg.role === "user" ? "ai-user" : ""}`}
              >
                {msg.text}
              </div>
            ))
          )}
          {loading && <div className="ai-message ai-status">Thinking...</div>}
          <div ref={messagesEndRef} />
        </div>

        <div className="ai-input-area">
          <input
            type="text"
            placeholder="Ask your DSA question..."
            value={message}
            disabled={loading}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") sendMessage();
            }}
          />
          <button type="button" onClick={sendMessage} disabled={loading}>
            {loading ? "..." : "Send"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AICoach;