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
  Download,
  Target,
  CheckCircle2,
} from "lucide-react";
import "./App.css";

const API_URL = "/api";

const STARTER_PROMPTS = [
  "Why should I hire you?",
  "Tell me about your best project",
  "What is your tech stack?",
];

const SAMPLE_JD = `Software Engineer (Full-Stack & AI)
We are looking for a full-stack engineer experienced with React, Java/Spring Boot or Python/FastAPI, SQL databases, and building scalable AI-powered web applications. Experience with Docker, Redis, Kafka, or LLM/RAG pipelines is a strong plus.`;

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

function GithubIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.02c-3.2.7-3.87-1.54-3.87-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.04 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

function LinkedinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
      <path d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
    </svg>
  );
}

function DraggableWindow({
  title,
  icon,
  isActive,
  onFocus,
  onClose,
  defaultPos,
  className = "",
  children,
}) {
  const [pos, setPos] = useState(defaultPos);
  const draggingRef = useRef(false);
  const offsetRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!draggingRef.current) return;
      const nextX = Math.max(0, Math.min(window.innerWidth - 240, e.clientX - offsetRef.current.x));
      const nextY = Math.max(30, Math.min(window.innerHeight - 90, e.clientY - offsetRef.current.y));
      setPos({ x: nextX, y: nextY });
    };

    const handleMouseUp = () => {
      draggingRef.current = false;
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  const handleMouseDown = (e) => {
    if (e.target.closest("button")) return;
    onFocus();
    draggingRef.current = true;
    offsetRef.current = {
      x: e.clientX - pos.x,
      y: e.clientY - pos.y,
    };
  };

  return (
    <div
      className={`mac-window ${className} ${isActive ? "active" : ""}`}
      style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
      onMouseDown={onFocus}
    >
      <div className="window-titlebar" onMouseDown={handleMouseDown}>
        <div className="traffic-lights">
          <button className="dot red" onClick={onClose} title="Close" />
          <span className="dot yellow" />
          <span className="dot green" />
        </div>
        <div className="window-title">
          {icon}
          <span>{title}</span>
        </div>
        <div className="titlebar-spacer" />
      </div>
      {children}
    </div>
  );
}

export default function App() {
  const [resume, setResume] = useState(null);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! Ask me anything about my projects, skills, or experience—or open **JD Match** in the Dock to check role fit.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const [jdText, setJdText] = useState("");
  const [jdLoading, setJdLoading] = useState(false);
  const [jdResult, setJdResult] = useState(null);

  const [openWindows, setOpenWindows] = useState({
    chat: true,
    resume: false,
    skills: false,
    contact: false,
    jdMatcher: false,
  });
  const [selectedProject, setSelectedProject] = useState(null);
  const [activeWindow, setActiveWindow] = useState("chat");
  const [clock, setClock] = useState("");

  const bottomRef = useRef(null);

  useEffect(() => {
    fetch(`${API_URL}/resume`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (data && typeof data === "object") {
          setResume(data);
        }
      })
      .catch((err) => console.error("Failed to fetch resume data:", err));
  }, []);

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
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.answer || "No response received." },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Could not reach the backend. Make sure FastAPI is running or check your API route.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeJD = async () => {
    if (!jdText.trim() || jdLoading) return;
    setJdLoading(true);
    setJdResult(null);

    try {
      const res = await fetch(`${API_URL}/match-jd`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ job_description: jdText }),
      });
      if (!res.ok) throw new Error("Failed to analyze JD");
      const data = await res.json();
      setJdResult(data);
    } catch {
      setJdResult({
        match_score: 0,
        summary: "Could not reach the backend to analyze this JD. Please try again.",
        matched_skills: [],
        relevant_projects: [],
        missing_or_partial: [],
      });
    } finally {
      setJdLoading(false);
    }
  };

  const firstName =
    typeof resume?.name === "string" && resume.name.trim()
      ? resume.name.trim().split(" ")[0]
      : "Gaurav";

  const projectsList =
    Array.isArray(resume?.projects) && resume.projects.length > 0
      ? resume.projects.slice(0, 5)
      : ["HireMe AI", "Exam Leak Prevention", "Full-Stack SaaS"];

  const skillsList = Array.isArray(resume?.skills) ? resume.skills : [];
  const educationList = Array.isArray(resume?.education) ? resume.education : [];
  const experiencesList = Array.isArray(resume?.experiences) ? resume.experiences : [];

  const initialChatX = typeof window !== "undefined" ? Math.max(24, window.innerWidth - 510) : 700;

  return (
    <div className="macos-desktop">
      <div className="desktop-watermark">
        <span>Hello, I&apos;m {resume?.name || "Gaurav Tripathi"}</span>
      </div>

      {/* TOP MACOS MENU BAR */}
      <header className="menubar">
        <div className="menubar-left">
          <span className="apple-brand"></span>
          <strong className="portfolio-title">{firstName}&apos;s Portfolio</strong>
          <button onClick={() => openAndFocus("resume")}>Projects</button>
          <button onClick={() => openAndFocus("jdMatcher")}>JD Match</button>
          <button onClick={() => openAndFocus("contact")}>Contact</button>
          <button onClick={() => openAndFocus("resume")}>Resume</button>
        </div>
        <div className="menubar-right">
          <span>{clock}</span>
        </div>
      </header>

      {/* DESKTOP ICONS (LEFT SIDE) */}
      <div className="desktop-icons">
        {projectsList.map((proj, idx) => (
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

      {/* DRAGGABLE WINDOW 1: "ASK ME" AI CHAT */}
      {openWindows.chat && (
        <DraggableWindow
          title="Ask Me"
          icon={<Sparkles size={14} className="sparkle-icon" />}
          isActive={activeWindow === "chat"}
          onFocus={() => setActiveWindow("chat")}
          onClose={() => closeWindow("chat")}
          defaultPos={{ x: initialChatX, y: 68 }}
          className="chat-window"
        >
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
        </DraggableWindow>
      )}

      {/* DRAGGABLE WINDOW 2: JOB DESCRIPTION MATCHER */}
      {openWindows.jdMatcher && (
        <DraggableWindow
          title="JD Role Matcher"
          icon={<Target size={14} className="jd-icon" />}
          isActive={activeWindow === "jdMatcher"}
          onFocus={() => setActiveWindow("jdMatcher")}
          onClose={() => closeWindow("jdMatcher")}
          defaultPos={{ x: 220, y: 64 }}
          className="jd-window"
        >
          <div className="window-content scrollable">
            <div className="jd-header-row">
              <p className="muted-text">
                Paste a job description to see how {firstName}&apos;s skills and projects align.
              </p>
              <button
                type="button"
                className="sample-jd-btn"
                onClick={() => setJdText(SAMPLE_JD)}
              >
                Try Sample JD
              </button>
            </div>

            <textarea
              className="jd-textarea"
              rows={4}
              placeholder="Paste job requirements or role description here..."
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
            />

            <button
              className="primary-mac-btn"
              disabled={jdLoading || !jdText.trim()}
              onClick={handleAnalyzeJD}
            >
              <Target size={14} /> {jdLoading ? "Analyzing Fit..." : "Analyze Role Match"}
            </button>

            {jdResult && (
              <div className="jd-results">
                <div className="score-banner">
                  <div>
                    <span className="score-label">Overall Role Fit</span>
                    <div className="score-value">{jdResult.match_score}%</div>
                  </div>
                  <div className="score-bar-track">
                    <div
                      className="score-bar-fill"
                      style={{ width: `${Math.min(100, Math.max(0, jdResult.match_score))}%` }}
                    />
                  </div>
                </div>

                <p className="jd-summary">{jdResult.summary}</p>

                {Array.isArray(jdResult.matched_skills) && jdResult.matched_skills.length > 0 && (
                  <div className="resume-block">
                    <h4>
                      <CheckCircle2 size={14} /> Matched Skills
                    </h4>
                    <div className="skills-wrap">
                      {jdResult.matched_skills.map((skill, i) => (
                        <span key={i} className="matched-pill">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {Array.isArray(jdResult.relevant_projects) &&
                  jdResult.relevant_projects.length > 0 && (
                    <div className="resume-block">
                      <h4>Relevant Projects &amp; Experience</h4>
                      <ul>
                        {jdResult.relevant_projects.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                <button
                  className="secondary-mac-btn"
                  onClick={() =>
                    sendMessage(
                      `Based on this job description, pitch why I am a strong fit:\n\n${jdText.slice(0, 600)}`
                    )
                  }
                >
                  <Sparkles size={14} /> Pitch Me for This Role in Chat
                </button>
              </div>
            )}
          </div>
        </DraggableWindow>
      )}

      {/* DRAGGABLE WINDOW 3: PROJECT DETAILS */}
      {selectedProject && (
        <DraggableWindow
          title="Project Info"
          icon={<FolderOpen size={14} />}
          isActive={activeWindow === "project"}
          onFocus={() => setActiveWindow("project")}
          onClose={() => setSelectedProject(null)}
          defaultPos={{ x: 250, y: 120 }}
          className="secondary-window"
        >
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
        </DraggableWindow>
      )}

      {/* DRAGGABLE WINDOW 4: RESUME.PDF PREVIEW */}
      {openWindows.resume && (
        <DraggableWindow
          title="Resume.pdf — Preview"
          icon={<FileText size={14} />}
          isActive={activeWindow === "resume"}
          onFocus={() => setActiveWindow("resume")}
          onClose={() => closeWindow("resume")}
          defaultPos={{ x: 230, y: 82 }}
          className="secondary-window resume-win"
        >
          <div className="window-content scrollable">
            <div className="resume-top-header">
              <div>
                <h2>{resume?.name || "Gaurav Tripathi"}</h2>
                <p className="muted-text">
                  {resume?.email} {resume?.phone ? `• ${resume.phone}` : ""}
                </p>
              </div>
              <a
                href="/resume.pdf"
                download="Gaurav_Tripathi_Resume.pdf"
                className="primary-mac-btn"
              >
                <Download size={14} /> Download PDF
              </a>
            </div>

            {educationList.length > 0 && (
              <div className="resume-block">
                <h4>
                  <GraduationCap size={14} /> Education
                </h4>
                <ul>
                  {educationList.map((edu, i) => (
                    <li key={i}>{edu}</li>
                  ))}
                </ul>
              </div>
            )}

            {experiencesList.length > 0 && (
              <div className="resume-block">
                <h4>
                  <Briefcase size={14} /> Experience
                </h4>
                {experiencesList.map((exp, i) => (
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

            {Array.isArray(resume?.projects) && resume.projects.length > 0 && (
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
        </DraggableWindow>
      )}

      {/* DRAGGABLE WINDOW 5: SKILLS TERMINAL */}
      {openWindows.skills && (
        <DraggableWindow
          title="skills — zsh"
          icon={<Terminal size={14} />}
          isActive={activeWindow === "skills"}
          onFocus={() => setActiveWindow("skills")}
          onClose={() => closeWindow("skills")}
          defaultPos={{ x: 270, y: 140 }}
          className="secondary-window"
        >
          <div className="window-content terminal-body">
            <p className="cmd-line">$ cat technical_skills.json</p>
            <div className="skills-wrap">
              {skillsList.map((skill, i) => (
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
        </DraggableWindow>
      )}

      {/* DRAGGABLE WINDOW 6: CONTACT */}
      {openWindows.contact && (
        <DraggableWindow
          title="Contact"
          icon={<Mail size={14} />}
          isActive={activeWindow === "contact"}
          onFocus={() => setActiveWindow("contact")}
          onClose={() => closeWindow("contact")}
          defaultPos={{ x: 290, y: 160 }}
          className="secondary-window"
        >
          <div className="window-content">
            <h3>Get in Touch</h3>
            <p className="contact-line">
              <Mail size={15} /> {resume?.email || "Available on request"}
            </p>
            <p className="contact-line">
              <Phone size={15} /> {resume?.phone || "Available on request"}
            </p>
          </div>
        </DraggableWindow>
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

        <button className="dock-item purple" onClick={() => openAndFocus("jdMatcher")}>
          <Target size={22} />
          <span className="dock-tooltip">JD Match</span>
        </button>

        <a
          href="https://github.com/GAURAV3323"
          target="_blank"
          rel="noreferrer"
          className="dock-item dark"
        >
          <GithubIcon />
          <span className="dock-tooltip">GitHub</span>
        </a>

        <a
          href="https://www.linkedin.com"
          target="_blank"
          rel="noreferrer"
          className="dock-item blue"
        >
          <LinkedinIcon />
          <span className="dock-tooltip">LinkedIn</span>
        </a>

        <div className="dock-divider" />

        <button className="dock-item white" onClick={() => openAndFocus("chat")}>
          <Sparkles size={22} className="dock-sparkle" />
          <span className="dock-tooltip">Ask Me</span>
        </button>
      </nav>
    </div>
  );
}