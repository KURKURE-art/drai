
import { useState } from "react";
import "./index.css";

function App() {
  const [active, setActive] = useState("Chat");
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const menu = [
    { name: "Dashboard", icon: "⌂" },
    { name: "Chat", icon: "✧" },
    { name: "Symptoms", icon: "♡" },
    { name: "Medicines", icon: "✚" },
    { name: "Reports", icon: "▤" },
    { name: "History", icon: "◷" },
  ];

  async function sendMessage(e) {
    e.preventDefault();

    const question = message.trim();
    if (!question || loading) return;

    setMessages((previous) => [
      ...previous,
      { role: "user", text: question },
    ]);

    setMessage("");
    setLoading(true);
    setError("");

    try {
      const response = await fetch("https://drai-28284.containers.snapdeploy.app/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: question }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setMessages((previous) => [
        ...previous,
        { role: "assistant", text: data.reply },
      ]);
    } catch (err) {
      setError(
        err.message || "Could not connect to Dr AI. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function newConversation() {
    setMessages([]);
    setMessage("");
    setError("");
    setActive("Chat");
  }

  const suggestions = [
    "What is a normal blood pressure?",
    "Explain common cold symptoms",
    "What does vitamin D do?",
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✚</div>
          <div>
            <h2>Dr AI</h2>
            <span>YOUR HEALTH COMPANION</span>
          </div>
        </div>

        <button className="new-chat" onClick={newConversation}>
          + New conversation
        </button>

        <p className="menu-label">MENU</p>

        <nav>
          {menu.map((item) => (
            <button
              key={item.name}
              className={`nav-item ${active === item.name ? "active" : ""}`}
              onClick={() => setActive(item.name)}
            >
              <span>{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <span>✦</span>
            <strong>Your health matters.</strong>
            <p>Get clear, understandable health information.</p>
          </div>

          <div className="profile">
            <div className="avatar">U</div>
            <div>
              <strong>My Account</strong>
              <p>Personal workspace</p>
            </div>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <span>Workspace / {active}</span>
          <div className="status"><i /> AI ASSISTANT</div>
        </header>

        <section className="content">
          <div className="welcome">
            <span className="eyebrow">✦ YOUR PERSONAL HEALTH ASSISTANT</span>
            <h1>
              Your health journey,
              <br />
              <span>made simpler.</span>
            </h1>
            <p>
              Welcome to Dr AI. Ask health-related questions and
              explore reliable, easy-to-understand information.
            </p>
          </div>

          <div className="chat-card">
            <div className="chat-heading">
              <div className="doctor-avatar">✚</div>
              <div>
                <h3>Dr AI Assistant</h3>
                <p>Medical information assistant</p>
              </div>
              <span className="online">● Online</span>
            </div>

            <div className="chat-body">
              <div className="bot-message">
                <div className="small-avatar">✚</div>
                <div>
                  <strong>Hello! Welcome to Dr AI.</strong>
                  <p>
                    How can I help you today? You can ask me about
                    health topics, symptoms, or medical terminology.
                  </p>
                  <small>
                    Educational information, not a medical diagnosis.
                  </small>
                </div>
              </div>

              {messages.map((item, index) => (
                <div
                  key={index}
                  className={
                    item.role === "user" ? "user-message" : "bot-message"
                  }
                >
                  {item.role === "assistant" && (
                    <div className="small-avatar">✚</div>
                  )}

                  <div>
                    <strong>
                      {item.role === "user" ? "You" : "Dr AI"}
                    </strong>
                    <p>{item.text}</p>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="bot-message">
                  <div className="small-avatar">✚</div>
                  <div>
                    <strong>Dr AI</strong>
                    <p>Thinking... Please wait.</p>
                  </div>
                </div>
              )}

              {error && (
                <p className="error-message">
                  {error}
                </p>
              )}

              {messages.length === 0 && (
                <div className="suggestions">
                  <p>TRY ASKING</p>
                  {suggestions.map((question) => (
                    <button
                      key={question}
                      onClick={() => setMessage(question)}
                    >
                      {question} <span>↗</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form className="chat-input" onSubmit={sendMessage}>
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask Dr AI anything about health..."
                disabled={loading}
              />
              <button type="submit" disabled={loading || !message.trim()}>
                ↑
              </button>
            </form>
          </div>

          <div className="disclaimer">
            <span>ⓘ</span>
            Dr AI provides educational health information and does not
            replace professional medical advice.
          </div>
        </section>
      </main>
    </div>
  );
}

export default App;
