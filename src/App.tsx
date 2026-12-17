import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import {
  BookOpen,
  Check,
  Copy,
  Eraser,
  GraduationCap,
  PanelLeftOpen,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import {
  ChatMessage,
  ChatSession,
  DepthPref,
  EducationLevel,
  ImageAttachment,
  LanguagePref,
  StudyMode,
  SubjectItem,
} from "./types/tutor";
import {
  EDUCATION_LEVELS,
  FOLLOW_UP_ACTIONS,
  STUDY_TOOLS,
} from "./data/studyConfig";
import { ChatSidebar } from "./components/ChatSidebar";
import { Composer } from "./components/Composer";
import { MarkdownRenderer } from "./components/MarkdownRenderer";
import { SubjectWorkspace } from "./components/SubjectWorkspace";
import { NotesModule } from "./components/NotesModule";
import { TypewriterText } from "./components/TypewriterText";

const STORAGE_SESSIONS_KEY = "lumina_tutor_sessions_v1";

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function buildSessionTitle(text: string, mode: StudyMode, subjectName?: string): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) {
    const tool = STUDY_TOOLS.find((t) => t.id === mode);
    return subjectName ? `${subjectName} · ${tool?.label ?? "Study"}` : `${tool?.label ?? "Study"} Photo Question`;
  }
  return cleaned.length > 48 ? `${cleaned.slice(0, 48)}...` : cleaned;
}

function loadSavedSessions(): ChatSession[] {
  try {
    const raw = localStorage.getItem(STORAGE_SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as ChatSession[]).map((session) => ({
      ...session,
      messages: Array.isArray(session.messages)
        ? session.messages.map((m) =>
            m.role === "assistant" && !m.content?.trim()
              ? {
                  ...m,
                  content: "Previous response was interrupted. Click Try Again to regenerate.",
                  error: true,
                }
              : m
          )
        : [],
    }));
  } catch {
    return [];
  }
}

export default function App() {
  const [sessions, setSessions] = useState<ChatSession[]>(() => loadSavedSessions());
  const [activeSessionId, setActiveSessionId] = useState<string>("");
  const [mode, setMode] = useState<StudyMode>("ask");
  const [selectedSubject, setSelectedSubject] = useState<SubjectItem | null>(null);
  const [level, setLevel] = useState<EducationLevel>("auto");
  const [language, setLanguage] = useState<LanguagePref>("auto");
  const [depth, setDepth] = useState<DepthPref>("auto");
  const [input, setInput] = useState<string>("");
  const [attachment, setAttachment] = useState<ImageAttachment | null>(null);
  const [streamingBySession, setStreamingBySession] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.innerWidth >= 1024 : true
  );
  const [showNotesHub, setShowNotesHub] = useState<boolean>(false);

  const requestControllersRef = useRef<Map<string, AbortController>>(new Map());
  const sessionRequestIdRef = useRef<Map<string, string>>(new Map());
  const submittingLockRef = useRef<boolean>(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const composerInputRef = useRef<HTMLTextAreaElement | null>(null);
  const heroRef = useRef<HTMLElement | null>(null);
  const modesRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const serializable = sessions.slice(0, 30).map((session) => ({
        ...session,
        messages: session.messages.map((m) => ({
          ...m,
          imagePreviewUrl: undefined,
        })),
      }));
      localStorage.setItem(STORAGE_SESSIONS_KEY, JSON.stringify(serializable));
    } catch {
      // Ignore quota errors
    }
  }, [sessions]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? null,
    [sessions, activeSessionId]
  );

  const messages = activeSession ? activeSession.messages : [];
  const activeStreamingMsgId = activeSessionId ? streamingBySession[activeSessionId] : undefined;
  const isCurrentStreaming = Boolean(activeStreamingMsgId);
  const activeTool = STUDY_TOOLS.find((t) => t.id === mode) ?? STUDY_TOOLS[0];
  const activeLevelLabel = EDUCATION_LEVELS.find((l) => l.id === level)?.label;
  const isHomeView = messages.length === 0;

  useEffect(() => {
    if (!isHomeView || typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      if (heroRef.current) {
        gsap.fromTo(
          heroRef.current,
          { opacity: 0, y: 14 },
          { opacity: 1, y: 0, duration: 0.45, ease: "power3.out", clearProps: "transform" }
        );
      }
      if (modesRef.current) {
        const modeBtns = modesRef.current.querySelectorAll("[data-mode-card]");
        if (modeBtns.length > 0) {
          gsap.fromTo(
            modeBtns,
            { opacity: 0, y: 10 },
            {
              opacity: 1,
              y: 0,
              duration: 0.3,
              stagger: 0.02,
              ease: "power2.out",
              clearProps: "transform",
            }
          );
        }
      }
    });

    return () => ctx.revert();
  }, [isHomeView]);

  useEffect(() => {
    if (messages.length > 0) {
      messagesEndRef.current?.scrollIntoView({ behavior: "auto", block: "end" });
    }
  }, [messages.length, activeStreamingMsgId]);

  const abortSessionRequest = (sessionId: string) => {
    const reqId = sessionRequestIdRef.current.get(sessionId);
    if (!reqId) return;
    const controller = requestControllersRef.current.get(reqId);
    if (controller) {
      controller.abort();
      requestControllersRef.current.delete(reqId);
    }
    sessionRequestIdRef.current.delete(sessionId);
    setStreamingBySession((prev) => {
      if (!prev[sessionId]) return prev;
      const next = { ...prev };
      delete next[sessionId];
      return next;
    });
  };

  const handleStopCurrent = () => {
    if (!activeSessionId) return;
    abortSessionRequest(activeSessionId);
  };

  const handleNewChat = () => {
    setActiveSessionId("");
    setSelectedSubject(null);
    setInput("");
    setAttachment(null);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
    setTimeout(() => composerInputRef.current?.focus(), 20);
  };

  const handleClearCurrentChat = () => {
    if (activeSessionId) {
      abortSessionRequest(activeSessionId);
      setSessions((prev) => prev.filter((s) => s.id !== activeSessionId));
      setActiveSessionId("");
    }
    setInput("");
    setAttachment(null);
  };

  const handleSelectSession = (id: string) => {
    const target = sessions.find((s) => s.id === id);
    if (!target) return;
    setActiveSessionId(id);
    setMode(target.mode);
    if (target.level) setLevel(target.level);
    setAttachment(null);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  const handleDeleteSession = (id: string) => {
    abortSessionRequest(id);
    setSessions((prev) => prev.filter((s) => s.id !== id));
    if (activeSessionId === id) {
      setActiveSessionId("");
    }
  };

  const handleClearAllHistory = () => {
    for (const controller of requestControllersRef.current.values()) {
      controller.abort();
    }
    requestControllersRef.current.clear();
    sessionRequestIdRef.current.clear();
    setStreamingBySession({});
    setSessions([]);
    setActiveSessionId("");
    try {
      localStorage.removeItem(STORAGE_SESSIONS_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  const updateSessionMessages = (
    targetSessionId: string,
    updater: (prev: ChatMessage[]) => ChatMessage[]
  ) => {
    setSessions((prev) =>
      prev.map((session) =>
        session.id === targetSessionId
          ? {
              ...session,
              messages: updater(session.messages),
              updatedAt: Date.now(),
            }
          : session
      )
    );
  };

  const streamTutorResponse = async ({
    sessionId,
    promptText,
    imagePayload,
    historyMessages,
    assistantMsgId,
    activeMode,
    subjectName,
    educationLevel,
  }: {
    sessionId: string;
    promptText: string;
    imagePayload: { mimeType: string; data: string } | null;
    historyMessages: ChatMessage[];
    assistantMsgId: string;
    activeMode: StudyMode;
    subjectName?: string;
    educationLevel: EducationLevel;
  }) => {
    const requestId = createId();
    const controller = new AbortController();
    requestControllersRef.current.set(requestId, controller);
    sessionRequestIdRef.current.set(sessionId, requestId);

    setStreamingBySession((prev) => ({ ...prev, [sessionId]: assistantMsgId }));

    let accumulatedText = "";
    let capturedInteractionId = "";
    let capturedSubject = subjectName || "";
    let sawDone = false;
    let sawError = false;
    let rafId: number | null = null;
    let firstChunkRendered = false;

    const flushAccumulatedText = (finalInteractionId?: string) => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      const textSnapshot = accumulatedText;
      const idSnapshot = finalInteractionId || capturedInteractionId;
      const subjectSnapshot = capturedSubject || undefined;
      updateSessionMessages(sessionId, (prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? {
                ...m,
                content: textSnapshot,
                subjectName: subjectSnapshot || m.subjectName,
                interactionId: idSnapshot || m.interactionId,
              }
            : m
        )
      );
    };

    const scheduleFlush = () => {
      if (!firstChunkRendered) {
        firstChunkRendered = true;
        flushAccumulatedText();
        return;
      }
      if (rafId === null) {
        rafId = requestAnimationFrame(() => {
          rafId = null;
          flushAccumulatedText();
        });
      }
    };

    const processSseEvent = (rawEvent: string) => {
      const lines = rawEvent.split("\n");
      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        const jsonStr = line.slice(6).trim();
        if (!jsonStr) continue;

        try {
          const evt = JSON.parse(jsonStr) as {
            type: string;
            text?: string;
            interactionId?: string;
            detectedSubject?: string;
            message?: string;
          };

          if (evt.detectedSubject) {
            capturedSubject = evt.detectedSubject;
          }

          if (evt.type === "meta" && evt.interactionId) {
            capturedInteractionId = evt.interactionId;
          } else if (evt.type === "delta" && evt.text) {
            accumulatedText += evt.text;
            scheduleFlush();
          } else if (evt.type === "done") {
            sawDone = true;
            const finalId = evt.interactionId || capturedInteractionId;
            if (accumulatedText.trim()) {
              flushAccumulatedText(finalId);
            } else {
              updateSessionMessages(sessionId, (prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId
                    ? {
                        ...m,
                        content: "No response text was returned. Please try again.",
                        error: true,
                        subjectName: capturedSubject || m.subjectName,
                        interactionId: finalId || m.interactionId,
                      }
                    : m
                )
              );
            }
          } else if (evt.type === "error") {
            sawError = true;
            if (rafId !== null) {
              cancelAnimationFrame(rafId);
              rafId = null;
            }
            updateSessionMessages(sessionId, (prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      content:
                        evt.message ||
                        "An error occurred while generating your answer.",
                      error: true,
                    }
                  : m
              )
            );
          }
        } catch {
          // Ignore malformed SSE fragment
        }
      }
    };

    try {
      const response = await fetch("/api/tutor/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          prompt: promptText,
          mode: activeMode,
          subject: subjectName || "auto",
          level: educationLevel,
          language,
          depth,
          history: historyMessages
            .filter((m) => !m.error && m.content.trim())
            .map((m) => ({
              role: m.role,
              text: m.content,
            })),
          ...(imagePayload ? { image: imagePayload } : {}),
        }),
      });

      if (!response.ok || !response.body) {
        let errMessage = "Unable to connect to the AI Tutor service.";
        try {
          const data = await response.json();
          if (data?.error) errMessage = data.error;
        } catch {
          // Use fallback message
        }
        updateSessionMessages(sessionId, (prev) =>
          prev.map((m) =>
            m.id === assistantMsgId ? { ...m, content: errMessage, error: true } : m
          )
        );
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split("\n\n");
        buffer = events.pop() ?? "";

        for (const rawEvent of events) {
          processSseEvent(rawEvent);
        }
      }

      if (buffer.trim()) {
        processSseEvent(buffer);
      }

      if (!sawDone && !sawError) {
        if (accumulatedText.trim()) {
          flushAccumulatedText();
        } else {
          updateSessionMessages(sessionId, (prev) =>
            prev.map((m) =>
              m.id === assistantMsgId
                ? {
                    ...m,
                    content: "The response stream ended unexpectedly. Please try again.",
                    error: true,
                  }
                : m
            )
          );
        }
      }
    } catch (err) {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (err instanceof DOMException && err.name === "AbortError") {
        if (accumulatedText.trim()) {
          flushAccumulatedText();
        } else {
          updateSessionMessages(sessionId, (prev) =>
            prev.map((m) =>
              m.id === assistantMsgId
                ? {
                    ...m,
                    content: "Generation stopped.",
                    error: true,
                  }
                : m
            )
          );
        }
        return;
      }
      const message =
        err instanceof Error ? err.message : "Network error while contacting tutor.";
      updateSessionMessages(sessionId, (prev) =>
        prev.map((m) =>
          m.id === assistantMsgId ? { ...m, content: message, error: true } : m
        )
      );
    } finally {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
      requestControllersRef.current.delete(requestId);
      if (sessionRequestIdRef.current.get(sessionId) === requestId) {
        sessionRequestIdRef.current.delete(sessionId);
      }
      setStreamingBySession((prev) => {
        if (prev[sessionId] !== assistantMsgId) return prev;
        const next = { ...prev };
        delete next[sessionId];
        return next;
      });
    }
  };

  const sendQuestion = async (
    overridePrompt?: string,
    overrideMode?: StudyMode,
    overrideSubject?: string
  ) => {
    if (submittingLockRef.current || isCurrentStreaming) return;

    const promptText = (overridePrompt ?? input).trim();
    const currentAttachment = overridePrompt ? null : attachment;
    const effectiveMode = overrideMode ?? mode;
    const effectiveSubject =
      overrideSubject ?? selectedSubject?.name ?? activeSession?.subjectName;

    if (!promptText && !currentAttachment) return;

    submittingLockRef.current = true;
    try {
      const userMsg: ChatMessage = {
        id: createId(),
        role: "user",
        content:
          promptText || "Examine this image and solve or explain it clearly step by step.",
        timestamp: Date.now(),
        mode: effectiveMode,
        subjectName: effectiveSubject,
        level,
        imagePreviewUrl: currentAttachment?.previewUrl,
      };

      const assistantMsgId = createId();
      const assistantPlaceholder: ChatMessage = {
        id: assistantMsgId,
        role: "assistant",
        content: "",
        timestamp: Date.now(),
        mode: effectiveMode,
        subjectName: effectiveSubject,
        level,
      };

      const priorMessages = activeSession ? activeSession.messages : [];
      let targetSessionId = activeSessionId;

      if (!targetSessionId) {
        const newSessionId = createId();
        const newSession: ChatSession = {
          id: newSessionId,
          title: buildSessionTitle(promptText, effectiveMode, effectiveSubject),
          mode: effectiveMode,
          subjectName: effectiveSubject,
          level,
          messages: [userMsg, assistantPlaceholder],
          updatedAt: Date.now(),
        };
        targetSessionId = newSessionId;
        setSessions((prev) => [newSession, ...prev]);
        setActiveSessionId(newSessionId);
      } else {
        setSessions((prev) =>
          prev.map((session) =>
            session.id === targetSessionId
              ? {
                  ...session,
                  mode: effectiveMode,
                  subjectName: effectiveSubject || session.subjectName,
                  level,
                  messages: [...session.messages, userMsg, assistantPlaceholder],
                  updatedAt: Date.now(),
                }
              : session
          )
        );
      }

      if (!overridePrompt) {
        setInput("");
        setAttachment(null);
      }

      submittingLockRef.current = false;

      await streamTutorResponse({
        sessionId: targetSessionId,
        promptText: userMsg.content,
        imagePayload: currentAttachment
          ? { mimeType: currentAttachment.mimeType, data: currentAttachment.data }
          : null,
        historyMessages: priorMessages,
        assistantMsgId,
        activeMode: effectiveMode,
        subjectName: effectiveSubject,
        educationLevel: level,
      });
    } finally {
      submittingLockRef.current = false;
    }
  };

  const handleRegenerate = async (assistantMessageId: string) => {
    if (!activeSession || isCurrentStreaming || submittingLockRef.current) return;
    const msgIndex = activeSession.messages.findIndex(
      (m) => m.id === assistantMessageId
    );
    if (msgIndex <= 0) return;

    let userIndex = msgIndex - 1;
    while (userIndex >= 0 && activeSession.messages[userIndex].role !== "user") {
      userIndex--;
    }
    if (userIndex < 0) return;

    const userMsg = activeSession.messages[userIndex];
    const historyBeforeUser = activeSession.messages.slice(0, userIndex);
    const effectiveMode = userMsg.mode ?? activeSession.mode;
    const effectiveSubject = userMsg.subjectName ?? activeSession.subjectName;
    const effectiveLevel = userMsg.level ?? activeSession.level ?? level;
    const newAssistantId = createId();

    const updatedList = [
      ...activeSession.messages.slice(0, userIndex + 1),
      {
        id: newAssistantId,
        role: "assistant" as const,
        content: "",
        timestamp: Date.now(),
        mode: effectiveMode,
        subjectName: effectiveSubject,
        level: effectiveLevel,
      },
    ];

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSession.id
          ? { ...s, messages: updatedList, updatedAt: Date.now() }
          : s
      )
    );

    await streamTutorResponse({
      sessionId: activeSession.id,
      promptText: userMsg.content,
      imagePayload: null,
      historyMessages: historyBeforeUser,
      assistantMsgId: newAssistantId,
      activeMode: effectiveMode,
      subjectName: effectiveSubject,
      educationLevel: effectiveLevel,
    });
  };

  const handleCopyAnswer = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleModeSelect = (nextMode: StudyMode) => {
    setMode(nextMode);
    setTimeout(() => composerInputRef.current?.focus(), 20);
  };

  const handleRunSubjectTool = (
    prompt: string,
    toolMode: StudyMode,
    subjectName: string,
    autoSend: boolean
  ) => {
    setMode(toolMode);
    if (autoSend) {
      sendQuestion(prompt, toolMode, subjectName);
    } else {
      setInput(prompt);
      setTimeout(() => composerInputRef.current?.focus(), 20);
    }
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#111111] text-white">
      <ChatSidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onNewChat={handleNewChat}
        onSelectSession={handleSelectSession}
        onDeleteSession={handleDeleteSession}
        onClearAllHistory={handleClearAllHistory}
      />

      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* Strict 3-zone Top Bar */}
        <header className="flex items-center justify-between gap-8 px-4 sm:px-6 py-3.5 border-b border-[#F5B6D0]/15 bg-[#1B171A] shrink-0">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={handleNewChat}
            className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <GraduationCap className="w-5 h-5 text-[#F5B6D0] shrink-0" />
            <span>KNOWLEDGE HUB</span>
          </button>

          {/* Zone 2: 4 single-line mode links */}
          <nav
            aria-label="Primary study modes"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-[#C8C0C5]"
          >
            {(
              [
                { id: "ask", label: "Ask Anything" },
                { id: "math", label: "Math Solver" },
                { id: "mcq", label: "MCQ Practice" },
                { id: "exam", label: "Exam Prep" },
              ] as const
            ).map((navItem) => (
              <button
                key={navItem.id}
                type="button"
                onClick={() => handleModeSelect(navItem.id)}
                className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer pb-0.5 border-b-2 ${
                  mode === navItem.id
                    ? "text-[#F5B6D0] border-[#F5B6D0]"
                    : "border-transparent hover:text-white"
                }`}
              >
                {navItem.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setShowNotesHub((h) => !h)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold bg-[#1B171A] text-[#F5B6D0] border border-[#F5B6D0]/30 hover:bg-[#F5B6D0] hover:text-[#111111] transition-all whitespace-nowrap cursor-pointer shadow-xs"
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Notes Hub</span>
            </button>
            <button
              type="button"
              onClick={handleNewChat}
              className="px-4 py-2 rounded-lg bg-[#F5B6D0] hover:bg-[#E7A5BC] text-[#111111] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 shadow-[0_0_20px_-6px_rgba(245,182,208,0.45)] cursor-pointer"
            >
              New Chat
            </button>
          </div>
        </header>

        {/* Workspace sub-bar */}
        <div className="flex items-center justify-between gap-4 px-4 sm:px-6 py-2 border-b border-[#F5B6D0]/10 bg-[#111111] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {!sidebarOpen && (
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open chat history"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#C8C0C5] hover:text-[#F5B6D0] hover:bg-[#1B171A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <PanelLeftOpen className="w-4 h-4 shrink-0 text-[#F5B6D0]" />
                <span>History</span>
              </button>
            )}
            <div className="flex items-center gap-2 text-xs text-[#C8C0C5] min-w-0">
              <span className="font-medium text-white truncate">
                {activeTool.label}
              </span>
              {(selectedSubject?.name || activeSession?.subjectName) && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-medium text-[#F5B6D0] truncate">
                    {selectedSubject?.name || activeSession?.subjectName}
                  </span>
                </>
              )}
              {level !== "auto" && activeLevelLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="hidden sm:inline truncate">{activeLevelLabel}</span>
                </>
              )}
              <span aria-hidden="true" className="hidden md:inline">
                ·
              </span>
              <span className="hidden md:inline truncate">
                {activeTool.shortDesc}
              </span>
            </div>
          </div>

          {!isHomeView && (
            <button
              type="button"
              onClick={handleClearCurrentChat}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#C8C0C5] hover:text-[#F5B6D0] hover:bg-[#1B171A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Eraser className="w-3.5 h-3.5 shrink-0" />
              <span>Clear Chat</span>
            </button>
          )}
        </div>

        {/* Main Viewport */}
        {showNotesHub ? (
          <NotesModule
            onBackToDashboard={() => setShowNotesHub(false)}
            level={level}
            onRunAIPrompt={(p, m, s) => {
              setShowNotesHub(false);
              sendQuestion(p, m, s);
            }}
          />
        ) : isHomeView ? (
          <main className="flex-1 overflow-y-auto px-4 sm:px-8 py-8 sm:py-12">
            <div className="max-w-4xl mx-auto space-y-10">
              {/* Hero Heading & Input */}
              <section ref={heroRef} className="space-y-6">
                <div className="space-y-2.5 text-center sm:text-left">
                  <div className="text-xs font-semibold tracking-[0.18em] text-[#F5B6D0]">
                    YOUR WORLD OF LEARNING
                  </div>
                  <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white text-balance leading-[1.12]">
                    <TypewriterText text="KNOWLEDGE HUB" speed={35} />
                  </h1>
                  <p className="text-base sm:text-lg text-[#C8C0C5]">
                    Ask Anything. Learn Everything.
                  </p>
                </div>

                <Composer
                  value={input}
                  onChange={setInput}
                  onSubmit={() => sendQuestion()}
                  onStop={handleStopCurrent}
                  isStreaming={isCurrentStreaming}
                  mode={mode}
                  level={level}
                  language={language}
                  depth={depth}
                  onLevelChange={setLevel}
                  onLanguageChange={setLanguage}
                  onDepthChange={setDepth}
                  attachment={attachment}
                  onAttachmentChange={setAttachment}
                  inputRef={composerInputRef}
                />
              </section>

              {/* All 11 Global Study Modes */}
              <section className="space-y-3" aria-labelledby="study-tools-heading">
                <div className="flex items-baseline justify-between gap-4">
                  <h2
                    id="study-tools-heading"
                    className="font-display text-base font-semibold text-white"
                  >
                    Study Modes
                  </h2>
                  <span className="text-xs text-[#C8C0C5]">
                    Select a mode to tailor the explanation format
                  </span>
                </div>

                <div
                  ref={modesRef}
                  className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2"
                >
                  {STUDY_TOOLS.map((tool) => {
                    const isSelected = mode === tool.id;
                    return (
                      <button
                        key={tool.id}
                        data-mode-card
                        type="button"
                        onClick={() => handleModeSelect(tool.id)}
                        className={`text-left px-3.5 py-2.5 rounded-lg border transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#F5B6D0] text-[#111111] border-[#F5B6D0] font-semibold shadow-[0_0_20px_-6px_rgba(245,182,208,0.45)]"
                            : "kh-card-glow bg-[#1B171A] text-white"
                        }`}
                      >
                        <div className="text-sm font-medium whitespace-nowrap truncate">
                          {tool.label}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Complete All Subjects Learning System (59 subjects + Accounting Module) */}
              <SubjectWorkspace
                selectedSubject={selectedSubject}
                onSelectSubject={setSelectedSubject}
                level={level}
                onLevelChange={setLevel}
                onRunSubjectTool={handleRunSubjectTool}
              />
            </div>
          </main>
        ) : (
          <>
            {/* Active Conversation Stream */}
            <main className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
              <div className="max-w-3xl mx-auto space-y-6">
                {messages.map((msg, index) => {
                  const isThisStreaming =
                    msg.role === "assistant" && msg.id === activeStreamingMsgId;
                  const isLastAssistant =
                    msg.role === "assistant" && index === messages.length - 1;
                  const msgModeLabel =
                    STUDY_TOOLS.find((t) => t.id === msg.mode)?.label ?? "Tutor";

                  if (msg.role === "user") {
                    return (
                      <div key={msg.id} className="flex justify-end">
                        <div className="max-w-[85%] sm:max-w-[78%] rounded-xl px-4 py-3 bg-[#F5B6D0] text-[#111111] shadow-[0_4px_24px_-8px_rgba(245,182,208,0.4)]">
                          {msg.imagePreviewUrl && (
                            <img
                              src={msg.imagePreviewUrl}
                              alt="Uploaded question"
                              referrerPolicy="no-referrer"
                              className="max-h-56 rounded-lg mb-2.5 border border-[#111111]/20 object-contain bg-[#111111]/10"
                            />
                          )}
                          <p
                            dir="auto"
                            className="text-[15px] font-medium leading-relaxed whitespace-pre-wrap"
                          >
                            {msg.content}
                          </p>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={msg.id}
                      className="rounded-xl border border-[#F5B6D0]/20 bg-[#1B171A] p-5 sm:p-6 shadow-[0_0_28px_-14px_rgba(245,182,208,0.2)]"
                    >
                      <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-[#F5B6D0]/12 text-xs text-[#C8C0C5]">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-semibold text-[#F5B6D0] shrink-0">
                            KNOWLEDGE HUB Tutor
                          </span>
                          {msg.subjectName && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="truncate text-white">{msg.subjectName}</span>
                            </>
                          )}
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{msgModeLabel}</span>
                        </div>
                        {isThisStreaming && (
                          <span className="text-[#F5B6D0] font-medium shrink-0">
                            Streaming
                          </span>
                        )}
                      </div>

                      {msg.error ? (
                        <div className="space-y-3">
                          <p className="text-sm text-[#E7A5BC]">
                            {msg.content}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleRegenerate(msg.id)}
                            disabled={isCurrentStreaming}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[#111111] border border-[#F5B6D0]/25 text-white hover:border-[#F5B6D0] transition-colors cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5 text-[#F5B6D0]" />
                            <span>Try Again</span>
                          </button>
                        </div>
                      ) : msg.content ? (
                        <MarkdownRenderer content={msg.content} />
                      ) : isThisStreaming ? (
                        <span
                          aria-label="Waiting for first response token"
                          className="inline-block w-2 h-4 bg-[#F5B6D0] animate-pulse rounded-sm align-middle"
                        />
                      ) : null}

                      {!msg.error && msg.content && !isThisStreaming && (
                        <div className="mt-4 pt-3 border-t border-[#F5B6D0]/12 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleCopyAnswer(msg.id, msg.content)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#C8C0C5] hover:text-white hover:bg-[#111111] transition-colors whitespace-nowrap cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-[#F5B6D0]" />
                                  <span className="text-[#F5B6D0]">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5 text-[#F5B6D0]" />
                                  <span>Copy Answer</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleRegenerate(msg.id)}
                              disabled={isCurrentStreaming}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#C8C0C5] hover:text-white hover:bg-[#111111] transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <RefreshCw className="w-3.5 h-3.5 text-[#F5B6D0]" />
                              <span>Regenerate Answer</span>
                            </button>
                          </div>

                          {isLastAssistant && (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {FOLLOW_UP_ACTIONS.map((action) => (
                                <button
                                  key={action.label}
                                  type="button"
                                  onClick={() => sendQuestion(action.prompt)}
                                  className="px-2.5 py-1 rounded-md text-xs font-medium bg-[#111111] text-[#C8C0C5] border border-[#F5B6D0]/15 hover:border-[#F5B6D0]/50 hover:text-[#F5B6D0] transition-colors whitespace-nowrap cursor-pointer"
                                >
                                  {action.label}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>
            </main>

            {/* Bottom Composer + Quick Mode Strip */}
            <footer className="border-t border-[#F5B6D0]/15 bg-[#111111] px-4 sm:px-6 py-3 shrink-0">
              <div className="max-w-3xl mx-auto space-y-2.5">
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {STUDY_TOOLS.map((tool) => (
                    <button
                      key={tool.id}
                      type="button"
                      onClick={() => handleModeSelect(tool.id)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        mode === tool.id
                          ? "bg-[#F5B6D0] text-[#111111] font-semibold"
                          : "bg-[#1B171A] text-[#C8C0C5] border border-[#F5B6D0]/15 hover:border-[#F5B6D0]/45 hover:text-white"
                      }`}
                    >
                      {tool.label}
                    </button>
                  ))}
                </div>

                <Composer
                  value={input}
                  onChange={setInput}
                  onSubmit={() => sendQuestion()}
                  onStop={handleStopCurrent}
                  isStreaming={isCurrentStreaming}
                  mode={mode}
                  level={level}
                  language={language}
                  depth={depth}
                  onLevelChange={setLevel}
                  onLanguageChange={setLanguage}
                  onDepthChange={setDepth}
                  attachment={attachment}
                  onAttachmentChange={setAttachment}
                  compact
                  inputRef={composerInputRef}
                />
              </div>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
