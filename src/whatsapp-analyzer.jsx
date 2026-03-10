import { useState, useRef, useEffect } from "react";

const ACCENT = "#00e676";
const BG = "#0a0f0a";
const SURFACE = "#111811";
const BORDER = "#1e2e1e";

const styles = {
  app: {
    minHeight: "100vh",
    background: BG,
    color: "#e8f5e9",
    fontFamily: "'Courier New', 'Lucida Console', monospace",
    display: "flex",
    flexDirection: "column",
  },
  header: {
    borderBottom: `1px solid ${BORDER}`,
    padding: "18px 28px",
    display: "flex",
    alignItems: "center",
    gap: 14,
    background: SURFACE,
  },
  logo: {
    width: 36, height: 36, borderRadius: "50%", background: ACCENT,
    display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18,
  },
  title: { fontSize: 18, fontWeight: "bold", color: ACCENT, letterSpacing: 2, textTransform: "uppercase" },
  sub: { fontSize: 11, color: "#4a7a4a", letterSpacing: 1 },
  main: { display: "flex", flex: 1, height: "calc(100vh - 70px)" },
  sidebar: {
    width: 320, borderRight: `1px solid ${BORDER}`,
    display: "flex", flexDirection: "column", background: SURFACE, overflowY: "auto",
  },
  sidebarHead: {
    padding: "16px 18px 10px", borderBottom: `1px solid ${BORDER}`,
    fontSize: 11, color: "#4a7a4a", letterSpacing: 2, textTransform: "uppercase",
  },
  apiKeyBox: { margin: "12px 16px 8px", display: "flex", flexDirection: "column", gap: 6 },
  apiKeyInput: {
    background: "#0d130d", border: `1px solid ${BORDER}`, borderRadius: 6,
    padding: "8px 12px", color: "#e8f5e9", fontFamily: "inherit", fontSize: 12, outline: "none", width: "100%",
  },
  apiKeyHint: { fontSize: 10, color: "#3a5a3a", lineHeight: 1.6 },
  uploadZone: {
    margin: "12px 16px 0", border: `1.5px dashed ${BORDER}`, borderRadius: 8,
    padding: "20px 14px", textAlign: "center", cursor: "pointer",
    transition: "border-color 0.2s", background: "#0d130d",
  },
  uploadZoneActive: { borderColor: ACCENT, background: "#0d1a0d" },
  uploadIcon: { fontSize: 28, marginBottom: 8, display: "block" },
  uploadText: { fontSize: 12, color: "#5a8a5a", lineHeight: 1.6 },
  pasteLabel: { margin: "10px 16px 4px", fontSize: 11, color: "#3a5a3a", letterSpacing: 1, textAlign: "center" },
  textarea: {
    flex: 1, background: "#0d130d", color: "#c8e6c9", border: `1px solid ${BORDER}`, borderRadius: 6,
    margin: "0 16px 16px", padding: "10px 12px", fontSize: 11, fontFamily: "inherit",
    resize: "none", outline: "none", lineHeight: 1.5, minHeight: 120,
  },
  statsBox: {
    margin: "0 16px 16px", background: "#0d130d", border: `1px solid ${BORDER}`,
    borderRadius: 6, padding: "10px 14px", fontSize: 11, color: "#5a8a5a",
    display: "flex", flexWrap: "wrap", gap: 12,
  },
  stat: { display: "flex", flexDirection: "column", gap: 2 },
  statVal: { color: ACCENT, fontSize: 14, fontWeight: "bold" },
  chatArea: { flex: 1, display: "flex", flexDirection: "column", background: BG },
  messages: {
    flex: 1, overflowY: "auto", padding: "24px 28px",
    display: "flex", flexDirection: "column", gap: 16,
  },
  emptyState: {
    flex: 1, display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center", gap: 16, color: "#2a4a2a",
  },
  emptyIcon: { fontSize: 56 },
  emptyTitle: { fontSize: 15, color: "#3a6a3a", letterSpacing: 2, textAlign: "center", maxWidth: 340 },
  emptyHints: { display: "flex", flexDirection: "column", gap: 8, alignItems: "center" },
  hint: {
    background: SURFACE, border: `1px solid ${BORDER}`, borderRadius: 20,
    padding: "6px 16px", fontSize: 12, color: "#4a7a4a", cursor: "pointer",
    transition: "border-color 0.2s, color 0.2s",
  },
  msgUser: {
    alignSelf: "flex-end", background: "#1a3a1a", border: `1px solid #2a5a2a`,
    borderRadius: "16px 16px 4px 16px", padding: "10px 16px", maxWidth: "70%",
    fontSize: 13, lineHeight: 1.6, color: "#c8e6c9",
  },
  msgBot: {
    alignSelf: "flex-start", background: SURFACE, border: `1px solid ${BORDER}`,
    borderRadius: "16px 16px 16px 4px", padding: "12px 16px", maxWidth: "80%",
    fontSize: 13, lineHeight: 1.7, color: "#e8f5e9",
  },
  msgLabel: { fontSize: 10, color: "#3a6a3a", marginBottom: 4, letterSpacing: 1, textTransform: "uppercase" },
  inputRow: {
    display: "flex", gap: 10, padding: "16px 24px",
    borderTop: `1px solid ${BORDER}`, background: SURFACE,
  },
  input: {
    flex: 1, background: "#0d130d", border: `1px solid ${BORDER}`, borderRadius: 8,
    padding: "10px 16px", color: "#e8f5e9", fontFamily: "inherit", fontSize: 13, outline: "none",
  },
  sendBtn: {
    background: ACCENT, color: "#000", border: "none", borderRadius: 8,
    padding: "10px 20px", fontFamily: "inherit", fontSize: 13, fontWeight: "bold",
    cursor: "pointer", letterSpacing: 1,
  },
  sendBtnDisabled: { background: "#1a3a1a", color: "#3a6a3a", cursor: "not-allowed" },
  thinking: { display: "flex", gap: 4, alignItems: "center", padding: "4px 0" },
  dot: { width: 6, height: 6, borderRadius: "50%", background: ACCENT, animation: "bounce 1.2s infinite" },
};

function parseChat(text) {
  const lines = text.split("\n").filter(Boolean);
  const senders = new Set();
  let total = 0;
  const dateRegex = /^[\["]?(\d{1,2}[\/\.\-]\d{1,2}[\/\.\-]\d{2,4})[,\s].*?[:\]]\s*(.*?):\s(.+)/;
  for (const line of lines) {
    const m = line.match(dateRegex);
    if (m) { senders.add(m[2]); total++; }
  }
  return { senders: [...senders], total };
}

const HINTS = [
  "Who sent the most messages?",
  "What topics did we discuss most?",
  "Summarize the chat in 3 bullet points",
  "What was the funniest moment?",
  "When was the most active period?",
];

export default function App() {
  const [chatText, setChatText] = useState("");
  const [stats, setStats] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const fileRef = useRef();
  const bottomRef = useRef();

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  const handleFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      setChatText(text);
      setStats(parseChat(text));
      setMessages([]);
    };
    reader.readAsText(file);
  };

  const handlePaste = (e) => {
    const val = e.target.value;
    setChatText(val);
    if (val.trim().length > 50) setStats(parseChat(val));
  };

  const ask = async (question) => {
    if (!chatText.trim() || !question.trim() || loading || !apiKey.trim()) return;
    setMessages((m) => [...m, { role: "user", text: question }]);
    setInput("");
    setLoading(true);

    const history = messages.map((m) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.text }],
    }));

    const systemPrompt = `You are an expert WhatsApp chat analyst. The user has shared their WhatsApp chat export below. Answer questions about it accurately and concisely. Be direct and insightful.

--- WHATSAPP CHAT ---
${chatText.slice(0, 900000)}
--- END CHAT ---`;

    const contents = [
      { role: "user", parts: [{ text: systemPrompt + "\n\nReady to analyse. Please confirm." }] },
      { role: "model", parts: [{ text: "Ready. Ask me anything about the chat." }] },
      ...history,
      { role: "user", parts: [{ text: question }] },
    ];

    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey.trim()}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents }),
        }
      );
      const data = await res.json();
      const reply =
        data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        (data?.error ? `Error: ${data.error.message}` : "Sorry, couldn't get a response.");
      setMessages((m) => [...m, { role: "assistant", text: reply }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", text: "⚠️ Network error. Check your API key and try again." }]);
    }
    setLoading(false);
  };

  const hasChatText = chatText.trim().length > 0;
  const hasApiKey = apiKey.trim().length > 0;
  const canAsk = hasChatText && hasApiKey;

  const emptyTitle = !hasApiKey
    ? "ADD YOUR FREE GEMINI API KEY →"
    : !hasChatText
    ? "LOAD A CHAT TO BEGIN"
    : "CHAT LOADED · ASK ANYTHING";

  return (
    <div style={styles.app}>
      <div style={styles.header}>
        <div style={styles.logo}>💬</div>
        <div>
          <div style={styles.title}>Chat.Analyst</div>
          <div style={styles.sub}>WHATSAPP INTELLIGENCE ENGINE · POWERED BY GEMINI (FREE)</div>
        </div>
      </div>

      <div style={styles.main}>
        <div style={styles.sidebar}>
          <div style={styles.sidebarHead}>🔑 Gemini API Key</div>
          <div style={styles.apiKeyBox}>
            <input
              style={styles.apiKeyInput}
              type="password"
              placeholder="AIza..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            <div style={styles.apiKeyHint}>
              Get a free key (no credit card) →{" "}
              <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer"
                style={{ color: ACCENT, textDecoration: "none" }}>
                aistudio.google.com/apikey
              </a>
              <br />250 free requests/day · 1M token context window
            </div>
          </div>

          <div style={styles.sidebarHead}>📂 Load Chat</div>
          <div
            style={{ ...styles.uploadZone, ...(dragging ? styles.uploadZoneActive : {}) }}
            onClick={() => fileRef.current.click()}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); e.dataTransfer.files[0] && handleFile(e.dataTransfer.files[0]); }}
          >
            <span style={styles.uploadIcon}>📤</span>
            <div style={styles.uploadText}>
              Drop <strong style={{ color: ACCENT }}>.txt</strong> export here<br />
              or click to browse<br />
              <span style={{ color: "#3a5a3a", fontSize: 10 }}>WhatsApp → Chat → Export (no media)</span>
            </div>
            <input ref={fileRef} type="file" accept=".txt" style={{ display: "none" }}
              onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])} />
          </div>

          <div style={styles.pasteLabel}>— OR PASTE CHAT TEXT —</div>
          <textarea
            style={styles.textarea}
            placeholder="Paste your WhatsApp chat here..."
            value={chatText}
            onChange={handlePaste}
          />

          {stats && (
            <div style={styles.statsBox}>
              <div style={styles.stat}>
                <span style={styles.statVal}>{stats.total}</span>
                <span>messages</span>
              </div>
              <div style={styles.stat}>
                <span style={styles.statVal}>{stats.senders.length}</span>
                <span>participants</span>
              </div>
              <div style={{ width: "100%", color: "#3a6a3a", fontSize: 10 }}>
                {stats.senders.slice(0, 4).join(" · ")}{stats.senders.length > 4 ? ` +${stats.senders.length - 4}` : ""}
              </div>
            </div>
          )}
        </div>

        <div style={styles.chatArea}>
          <div style={styles.messages}>
            {messages.length === 0 && !loading ? (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>🔍</div>
                <div style={styles.emptyTitle}>{emptyTitle}</div>
                {canAsk && (
                  <div style={styles.emptyHints}>
                    {HINTS.map((h) => (
                      <div key={h} style={styles.hint} onClick={() => ask(h)}
                        onMouseOver={e => { e.currentTarget.style.borderColor = ACCENT; e.currentTarget.style.color = ACCENT; }}
                        onMouseOut={e => { e.currentTarget.style.borderColor = BORDER; e.currentTarget.style.color = "#4a7a4a"; }}>
                        {h}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <>
                {messages.map((m, i) => (
                  <div key={i} style={m.role === "user" ? styles.msgUser : styles.msgBot}>
                    {m.role !== "user" && <div style={styles.msgLabel}>✦ gemini analyst</div>}
                    <div style={{ whiteSpace: "pre-wrap" }}>{m.text}</div>
                  </div>
                ))}
                {loading && (
                  <div style={styles.msgBot}>
                    <div style={styles.msgLabel}>✦ gemini analyst</div>
                    <div style={styles.thinking}>
                      {[0, 0.2, 0.4].map((delay, i) => (
                        <div key={i} style={{ ...styles.dot, animationDelay: `${delay}s` }} />
                      ))}
                    </div>
                  </div>
                )}
                <div ref={bottomRef} />
              </>
            )}
          </div>

          <div style={styles.inputRow}>
            <input
              style={styles.input}
              placeholder={!hasApiKey ? "Add API key first..." : !hasChatText ? "Load a chat first..." : "Ask anything about the chat..."}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && ask(input)}
              disabled={!canAsk || loading}
            />
            <button
              style={{ ...styles.sendBtn, ...(!canAsk || loading || !input.trim() ? styles.sendBtnDisabled : {}) }}
              onClick={() => ask(input)}
              disabled={!canAsk || loading || !input.trim()}
            >
              ASK →
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes bounce {
          0%, 80%, 100% { transform: translateY(0); opacity: 0.4; }
          40% { transform: translateY(-6px); opacity: 1; }
        }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: ${BG}; }
        ::-webkit-scrollbar-thumb { background: ${BORDER}; border-radius: 2px; }
        textarea:focus, input:focus { border-color: #2a5a2a !important; }
        a:hover { text-decoration: underline !important; }
      `}</style>
    </div>
  );
}
