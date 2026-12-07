import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import {
  Sparkles,
  Send,
  Phone,
  Mail,
  FileText,
  Terminal,
  FolderOpen,
  Briefcase,
  GraduationCap,
  MessageSquare,
} from "lucide-react";
import "./App.css";

const API_URL = "/api";

const STARTER_PROMPTS = [
  "Why should I hire you?",
  "Tell me about your best project",
  "What is your tech stack?",
];

// macOS Blue Folder SVG Icon
function MacFolderIcon() {
  return (
    <svg viewBox="0 0 64 52" className="desktop-svg-icon">
      <path
        d="M4 8C4 5.79 5.79 4 8 4H22L27 10H56C58.21 10 60 11.79 60 14V44C60 46.21 58.21 48 56 48H8C5.79 48 4 46.21 4 44V8Z"
        fill="#2997ff"
      />
      <path
        d="M4 15H60V44C60 46.21 58.21 48 56 48H8C5.79 48 4 46.21 4 44V15Z"
        fill="url(#folderGrad)"
      />
      <defs>
        <linearGradient id="folderGrad" x1="32" y1="15" x2="32" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="#64b5ff" />
          <stop offset="1" stopColor="#1d7dfa" />
        </linearGradient>
      </defs>
    </svg>
  );
}

// macOS PDF Document SVG Icon
function MacPdfIcon() {
  return (
    <svg viewBox="0 0 56 64" className="desktop-svg-icon">
      <path
        d="M8 4H36L48 16V58C48 60.21 46.21 62 44 62H8C5.79 62 4 60.21 4 58V8C4 5.79 5.79 4 8 4Z"
        fill="#f8fafc"
      />
      <path d="M36 4L48 16H36V4Z" fill="#cbd5e1" />
      <rect x="10" y="34" width="32" height="14" rx="3" fill="#ef4444" />
      <text x="26" y="44" textAnchor="middle" fill="#ffffff" fontSize="9" fontWeight="700">
        PDF
      </text>
    </svg>
  );
}

export default function App() {
  const [resume, setResume] = useState(null);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! Ask me anything about my projects, skills, or experience—or click any folder on the desktop.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  // Window visibility & active z-index states
  const [openWindows, setOpenWindows] = useState({
    chat: true,
    resume: false,
    skills: false,
    contact: false,
  });
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeWindow, setActiveWindow] = useState("chat");
  const [clock, setClock] = useState("");

  const bottomRef = useRef(null);

  // Fetch parsed resume from FastAPI
  useEffect(() => {
    fetch(`${API_URL}/resume`)
      .then((res) => res.json())
      .then((data) => setResume(data))
      .catch(() => console.error("Backend not reachable on port 8000"));
  }, []);

  // Live macOS menu bar clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClock(
        now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }) +
          "  " +
          now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })
      );
    };
    updateClock();
    const timer = setInterval(updateClock, 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const openAndFocus = (winName) => {
    setOpenWindows((prev) => ({ ...prev, [winName]: true }));
    setActiveWindow(winName);
  };

  const closeWindow = (winName) => {
    setOpenWindows((prev) => ({ ...prev, [winName]: false }));
  };

  const sendMessage = async (questionText) => {
    const trimmed = questionText.trim();
    if (!trimmed || loading) return;

    openAndFocus("chat");
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });

      if (!res.ok) throw new Error("Server error");
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", text: data.answer }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Backend offline. Start FastAPI with `uvicorn main:app --reload` on port 8000.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const firstName = resume?.name ? resume.name.split(" ")[0] : "Gaurav";

  return (
    <div className="macos-desktop">
      {/* Subtle Background Hero Watermark */}
      <div className="desktop-watermark">
        <span>Hello, I&apos;m {resume?.name || "Gaurav Tripathi"}</span>
      </div>

      {/* TOP MACOS MENU BAR */}
      <header className="menubar">
        <div className="menubar-left">
          <span className="apple-brand"></span>
          <strong className="portfolio-title">{firstName}&apos;s Portfolio</strong>
          <button onClick={() => openAndFocus("resume")}>Projects</button>
          <button onClick={() => openAndFocus("contact")}>Contact</button>
          <button onClick={() => openAndFocus("resume")}>Resume</button>
        </div>
        <div className="menubar-right">
          <span>{clock}</span>
        </div>
      </header>

      {/* DESKTOP ICONS (LEFT SIDE) */}
      <div className="desktop-icons">
        {(resume?.projects?.length > 0
          ? resume.projects.slice(0, 5)
          : ["HireMe AI", "Exam Leak Prevention", "Full-Stack SaaS"]
        ).map((proj, idx) => (
          <button
            key={idx}
            className="desktop-icon-btn"
            onClick={() => {
              setSelectedProject(proj);
              setActiveWindow("project");
            }}
          >
            <MacFolderIcon />
            <span>{proj.length > 22 ? proj.slice(0, 22) + "..." : proj}</span>
          </button>
        ))}

        <button className="desktop-icon-btn" onClick={() => openAndFocus("resume")}>
          <MacPdfIcon />
          <span>Resume.pdf</span>
        </button>
      </div>

      {/* FLOATING WINDOW 1: "ASK ME" AI CHAT (CENTER-RIGHT) */}
      {openWindows.chat && (
        <div
          className={`mac-window chat-window ${activeWindow === "chat" ? "active" : ""}`}
          onMouseDown={() => setActiveWindow("chat")}
        >
          <div className="window-titlebar">
            <div className="traffic-lights">
              <button className="dot red" onClick={() => closeWindow("chat")} title="Close" />
              <span className="dot yellow" />
              <span className="dot green" />
            </div>
            <div className="window-title">
              <Sparkles size={14} className="sparkle-icon" />
              <span>Ask Me</span>
            </div>
            <div className="titlebar-spacer" />
          </div>

          <div className="chat-body">
            {messages.map((msg, i) => (
              <div key={i} className={`chat-row ${msg.role}`}>
                <div className="chat-bubble">
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
              </div>
            ))}
            {loading && (
              <div className="chat-row assistant">
                <div className="chat-bubble typing">Thinking...</div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {messages.length <= 2 && (
            <div className="starter-row">
              {STARTER_PROMPTS.map((q, i) => (
                <button
                  key={i}
                  className="starter-pill"
                  disabled={loading}
                  onClick={() => sendMessage(q)}
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            className="chat-input-bar"
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
          >
            <input
              type="text"
              placeholder="Type a message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            <button type="submit" disabled={loading || !input.trim()}>
              <Send size={15} />
            </button>
          </form>
        </div>
      )}

      {/* FLOATING WINDOW 2: PROJECT DETAILS */}
      {selectedProject && (
        <div
          className={`mac-window secondary-window ${activeWindow === "project" ? "active" : ""}`}
          onMouseDown={() => setActiveWindow("project")}
        >
          <div className="window-titlebar">
            <div className="traffic-lights">
              <button
                className="dot red"
                onClick={() => setSelectedProject(null)}
                title="Close"
              />
              <span className="dot yellow" />
              <span className="dot green" />
            </div>
            <div className="window-title">
              <FolderOpen size={14} />
              <span>Project Info</span>
            </div>
            <div className="titlebar-spacer" />
          </div>
          <div className="window-content">
            <h3>{selectedProject}</h3>
            <p className="muted-text">
              Click below to let the AI assistant explain the architecture, tech stack, and impact of
              this project.
            </p>
            <button
              className="primary-mac-btn"
              onClick={() => {
                sendMessage(`Tell me in detail about this project: ${selectedProject}`);
                setSelectedProject(null);
              }}
            >
              <Sparkles size={14} /> Ask AI About This Project
            </button>
          </div>
        </div>
      )}

      {/* FLOATING WINDOW 3: RESUME.PDF PREVIEW */}
      {openWindows.resume && (
        <div
          className={`mac-window secondary-window resume-win ${
            activeWindow === "resume" ? "active" : ""
          }`}
          onMouseDown={() => setActiveWindow("resume")}
        >
          <div className="window-titlebar">
            <div className="traffic-lights">
              <button className="dot red" onClick={() => closeWindow("resume")} title="Close" />
              <span className="dot yellow" />
              <span className="dot green" />
            </div>
            <div className="window-title">
              <FileText size={14} />
              <span>Resume.pdf — Preview</span>
            </div>
            <div className="titlebar-spacer" />
          </div>
          <div className="window-content scrollable">
            <h2>{resume?.name || "Gaurav Tripathi"}</h2>
            <p className="muted-text">
              {resume?.email} {resume?.phone ? `• ${resume.phone}` : ""}
            </p>

            {resume?.education?.length > 0 && (
              <div className="resume-block">
                <h4>
                  <GraduationCap size={14} /> Education
                </h4>
                <ul>
                  {resume.education.map((edu, i) => (
                    <li key={i}>{edu}</li>
                  ))}
                </ul>
              </div>
            )}

            {resume?.experiences?.length > 0 && (
              <div className="resume-block">
                <h4>
                  <Briefcase size={14} /> Experience
                </h4>
                {resume.experiences.map((exp, i) => (
                  <div key={i} className="exp-item">
                    <strong>
                      {exp.role} — {exp.company}
                    </strong>
                    <span>{exp.duration}</span>
                    <p>{exp.description}</p>
                  </div>
                ))}
              </div>
            )}

            {resume?.projects?.length > 0 && (
              <div className="resume-block">
                <h4>Projects</h4>
                <ul>
                  {resume.projects.map((p, i) => (
                    <li key={i}>{p}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {/* FLOATING WINDOW 4: SKILLS TERMINAL */}
      {openWindows.skills && (
        <div
          className={`mac-window secondary-window ${activeWindow === "skills" ? "active" : ""}`}
          onMouseDown={() => setActiveWindow("skills")}
        >
          <div className="window-titlebar">
            <div className="traffic-lights">
              <button className="dot red" onClick={() => closeWindow("skills")} title="Close" />
              <span className="dot yellow" />
              <span className="dot green" />
            </div>
            <div className="window-title">
              <Terminal size={14} />
              <span>skills — zsh</span>
            </div>
            <div className="titlebar-spacer" />
          </div>
          <div className="window-content terminal-body">
            <p className="cmd-line">$ cat technical_skills.json</p>
            <div className="skills-wrap">
              {(resume?.skills || []).map((skill, i) => (
                <button
                  key={i}
                  className="skill-pill"
                  onClick={() => sendMessage(`How have you used ${skill} in your work?`)}
                >
                  {skill}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* FLOATING WINDOW 5: CONTACT */}
      {openWindows.contact && (
        <div
          className={`mac-window secondary-window ${activeWindow === "contact" ? "active" : ""}`}
          onMouseDown={() => setActiveWindow("contact")}
        >
          <div className="window-titlebar">
            <div className="traffic-lights">
              <button className="dot red" onClick={() => closeWindow("contact")} title="Close" />
              <span className="dot yellow" />
              <span className="dot green" />
            </div>
            <div className="window-title">
              <Mail size={14} />
              <span>Contact</span>
            </div>
            <div className="titlebar-spacer" />
          </div>
          <div className="window-content">
            <h3>Get in Touch</h3>
            <p className="contact-line">
              <Mail size={15} /> {resume?.email || "Available on request"}
            </p>
            <p className="contact-line">
              <Phone size={15} /> {resume?.phone || "Available on request"}
            </p>
          </div>
        </div>
      )}

      {/* BOTTOM MACOS DOCK */}
      <nav className="macos-dock">
        <button className="dock-item green" onClick={() => openAndFocus("contact")}>
          <Phone size={22} />
          <span className="dock-tooltip">Contact</span>
        </button>

        <button className="dock-item blue" onClick={() => openAndFocus("contact")}>
          <Mail size={22} />
          <span className="dock-tooltip">Email</span>
        </button>

        <button className="dock-item yellow" onClick={() => openAndFocus("resume")}>
          <FileText size={22} />
          <span className="dock-tooltip">Resume.pdf</span>
        </button>

        <button className="dock-item dark" onClick={() => openAndFocus("skills")}>
          <Terminal size={22} />
          <span className="dock-tooltip">Skills</span>
        </button>

        <div className="dock-divider" />

        <button className="dock-item white" onClick={() => openAndFocus("chat")}>
          <Sparkles size={22} className="dock-sparkle" />
          <span className="dock-tooltip">Ask Me</span>
        </button>
      </nav>
    </div>
  );
}