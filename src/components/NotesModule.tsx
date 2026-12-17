import React, { useMemo, useState } from "react";
import {
  BookOpen,
  Bookmark,
  Check,
  Copy,
  Download,
  Edit3,
  FileText,
  Folder,
  Plus,
  Pin,
  Printer,
  Search,
  Share2,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { EducationLevel, StudyNote } from "../types/tutor";
import { ALL_SUBJECTS, EDUCATION_LEVELS } from "../data/studyConfig";
import { MarkdownRenderer } from "./MarkdownRenderer";
import { TypewriterText } from "./TypewriterText";

const STORAGE_NOTES_KEY = "knowledge_hub_study_notes_v1";

function loadSavedNotes(): StudyNote[] {
  try {
    const raw = localStorage.getItem(STORAGE_NOTES_KEY);
    if (!raw) {
      // Seed default professional sample notes
      return [
        {
          id: "note-1",
          title: "Newton's Laws of Motion & Applications",
          subject: "Physics",
          chapter: "Chapter 3: Dynamics",
          gradeLevel: "Intermediate / A Levels",
          content: `### Core Summary\nNewton's Laws of Motion form the foundation of classical mechanics, relating forces acting on a body to its motion.\n\n### Key Formulas\n- First Law: $\\sum F = 0$ (Inertia)\n- Second Law: $F = ma = \\frac{dp}{dt}$\n- Third Law: $F_{12} = -F_{21}$ (Action & Reaction)\n\n### Important Definitions\n- **Inertia**: The natural tendency of an object to resist changes in its state of motion.\n- **Momentum ($p$)**: The product of mass and velocity ($p = mv$).\n\n### Exam Preparation Points\n1. Always draw a clear Free Body Diagram (FBD) before solving mechanics problems.\n2. Remember that mass is scalar while weight is vector ($W = mg$).`,
          summary: "Comprehensive guide to Newton's three laws with momentum conservation and FBD problem-solving strategies.",
          isFavorite: true,
          isPinned: true,
          createdAt: Date.now() - 86400000 * 2,
          updatedAt: Date.now() - 86400000 * 2,
        },
        {
          id: "note-2",
          title: "Journal Entries & Accounting Equation",
          subject: "Accounting",
          chapter: "Chapter 2: Recording Transactions",
          gradeLevel: "Matric / Intermediate",
          content: `### Accounting Equation\n$$\\text{Assets} = \\text{Liabilities} + \\text{Owner's Capital}$$\n\n### Golden Rules of Debit & Credit\n1. **Personal Accounts**: Debit the receiver, Credit the giver.\n2. **Real Accounts**: Debit what comes in, Credit what goes out.\n3. **Nominal Accounts**: Debit all expenses and losses, Credit all incomes and gains.\n\n### Standard Journal Format\n| Date | Particulars | L.F. | Debit ($) | Credit ($) |\n|---|---|---|---|---|\n| 2026-03-01 | Cash A/C ... Dr. <br/> To Capital A/C | | 50,000 | 50,000 |\n| | *(Being business started with cash)* | | | |`,
          summary: "Mastering double-entry bookkeeping, debit/credit rules, and journal entry formatting.",
          isFavorite: true,
          isPinned: false,
          createdAt: Date.now() - 86400000 * 5,
          updatedAt: Date.now() - 86400000 * 5,
        },
      ];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

interface NotesModuleProps {
  onBackToDashboard: () => void;
  level: EducationLevel;
  onRunAIPrompt: (prompt: string, mode: any, subject: string) => void;
}

export const NotesModule: React.FC<NotesModuleProps> = ({
  onBackToDashboard,
  level,
  onRunAIPrompt,
}) => {
  const [notes, setNotes] = useState<StudyNote[]>(() => loadSavedNotes());
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "my_notes" | "all_notes" | "favorites" | "pinned" | "generator" | "editor"
  >("dashboard");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState("all");
  const [activeNote, setActiveNote] = useState<StudyNote | null>(null);

  // Editor State
  const [editId, setEditId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editSubject, setEditSubject] = useState("Physics");
  const [editChapter, setEditChapter] = useState("Chapter 1");
  const [editGrade, setEditGrade] = useState("Intermediate");
  const [editContent, setEditContent] = useState("");

  // AI Generator State
  const [genSubject, setGenSubject] = useState("Physics");
  const [genGrade, setGenGrade] = useState("Intermediate");
  const [genChapter, setGenChapter] = useState("Thermodynamics");
  const [genTopic, setGenTopic] = useState("First Law of Thermodynamics");
  const [genLang, setGenLang] = useState("english");
  const [isGeneratingNotes, setIsGeneratingNotes] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Save notes to localStorage
  const saveNotesList = (updated: StudyNote[]) => {
    setNotes(updated);
    try {
      localStorage.setItem(STORAGE_NOTES_KEY, JSON.stringify(updated));
    } catch {
      // Ignore quota errors
    }
  };

  const handleCreateNew = () => {
    setEditId(null);
    setEditTitle("");
    setEditSubject("Mathematics");
    setEditChapter("Chapter 1");
    setEditGrade("Intermediate");
    setEditContent("### Note Title\n\nWrite your detailed notes, definitions, and formulas here using Markdown...");
    setActiveTab("editor");
  };

  const handleEditNote = (note: StudyNote) => {
    setEditId(note.id);
    setEditTitle(note.title);
    setEditSubject(note.subject);
    setEditChapter(note.chapter);
    setEditGrade(note.gradeLevel);
    setEditContent(note.content);
    setActiveTab("editor");
  };

  const handleSaveNote = () => {
    if (!editTitle.trim() || !editContent.trim()) return;
    const now = Date.now();
    if (editId) {
      const updated = notes.map((n) =>
        n.id === editId
          ? {
              ...n,
              title: editTitle.trim(),
              subject: editSubject,
              chapter: editChapter.trim() || "General",
              gradeLevel: editGrade,
              content: editContent,
              updatedAt: now,
            }
          : n
      );
      saveNotesList(updated);
    } else {
      const newNote: StudyNote = {
        id: `note-${now}-${Math.random().toString(36).slice(2, 6)}`,
        title: editTitle.trim(),
        subject: editSubject,
        chapter: editChapter.trim() || "General",
        gradeLevel: editGrade,
        content: editContent,
        summary: editContent.slice(0, 120) + "...",
        isFavorite: false,
        isPinned: false,
        createdAt: now,
        updatedAt: now,
      };
      saveNotesList([newNote, ...notes]);
    }
    setActiveTab("my_notes");
  };

  const handleDeleteNote = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (confirm("Are you sure you want to delete this study note?")) {
      saveNotesList(notes.filter((n) => n.id !== id));
      if (activeNote?.id === id) {
        setActiveNote(null);
      }
    }
  };

  const handleToggleFavorite = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    saveNotesList(
      notes.map((n) => (n.id === id ? { ...n, isFavorite: !n.isFavorite } : n))
    );
  };

  const handleTogglePin = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    saveNotesList(
      notes.map((n) => (n.id === id ? { ...n, isPinned: !n.isPinned } : n))
    );
  };

  const handleCopyNote = async (content: string, id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    try {
      await navigator.clipboard.writeText(content);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore
    }
  };

  const handlePrintNote = (note: StudyNote) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <html>
        <head>
          <title>${note.title} - Knowledge Hub Notes</title>
          <style>
            body { font-family: sans-serif; padding: 40px; color: #111; line-height: 1.6; }
            h1 { color: #880e4f; border-bottom: 2px solid #f5b6d0; padding-bottom: 10px; }
            .meta { color: #666; font-size: 14px; margin-bottom: 20px; }
            hr { border: 0; border-top: 1px solid #ddd; margin: 20px 0; }
          </style>
        </head>
        <body>
          <h1>${note.title}</h1>
          <div class="meta">Subject: ${note.subject} | Chapter: ${note.chapter} | Grade: ${note.gradeLevel}</div>
          <hr/>
          <div>${note.content.replace(/\n/g, "<br/>")}</div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => printWindow.print(), 500);
  };

  const handleRunAIGenerator = async () => {
    if (!genTopic.trim()) return;
    setIsGeneratingNotes(true);
    const promptText = `Generate comprehensive, high-yield student study notes for ${genSubject} (${genGrade}), Chapter: "${genChapter}", Topic: "${genTopic}". Language: ${genLang}.
Include:
1. Short Summary
2. Detailed Explanations
3. Important Definitions
4. Key Points & Bullet Takeaways
5. Important Formulas (in KaTeX $...$)
6. 3 Important Short Questions with Answers
7. 2 Detailed Long Questions with Answers
8. Exam Preparation Tips & Common Mistakes`;

    try {
      const response = await fetch("/api/tutor/stream", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: promptText,
          mode: "exam",
          subject: genSubject,
          level: "intermediate",
          language: genLang,
          depth: "detailed",
        }),
      });

      if (!response.ok || !response.body) {
        throw new Error("Failed to generate notes from AI server.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");
        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const json = JSON.parse(line.slice(6));
              if (json.text) {
                fullText += json.text;
              }
            } catch {
              // Ignore
            }
          }
        }
      }

      const now = Date.now();
      const generatedNote: StudyNote = {
        id: `ai-note-${now}`,
        title: `${genSubject}: ${genTopic}`,
        subject: genSubject,
        chapter: genChapter || "AI Generated",
        gradeLevel: genGrade,
        content: fullText || `### AI Study Notes for ${genTopic}\n\nGenerated successfully.`,
        summary: `AI generated notes on ${genTopic} for ${genSubject}.`,
        isFavorite: true,
        isPinned: false,
        createdAt: now,
        updatedAt: now,
      };

      saveNotesList([generatedNote, ...notes]);
      setActiveNote(generatedNote);
      setActiveTab("my_notes");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Error generating AI notes.");
    } finally {
      setIsGeneratingNotes(false);
    }
  };

  const filteredNotes = useMemo(() => {
    let list = notes;
    const q = searchQuery.trim().toLowerCase();

    if (activeTab === "favorites") {
      list = list.filter((n) => n.isFavorite);
    } else if (activeTab === "pinned") {
      list = list.filter((n) => n.isPinned);
    } else if (activeTab === "all_notes" && selectedSubjectFilter !== "all") {
      list = list.filter((n) => n.subject.toLowerCase() === selectedSubjectFilter.toLowerCase());
    }

    if (q) {
      list = list.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.subject.toLowerCase().includes(q) ||
          n.chapter.toLowerCase().includes(q) ||
          n.content.toLowerCase().includes(q)
      );
    }
    return list;
  }, [notes, activeTab, searchQuery, selectedSubjectFilter]);

  const subjectCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const n of notes) {
      counts[n.subject] = (counts[n.subject] || 0) + 1;
    }
    return counts;
  }, [notes]);

  return (
    <div className="flex-1 flex flex-col h-full bg-[#111111] text-[#FFFFFF] overflow-y-auto px-4 sm:px-8 py-6 space-y-8">
      {/* Top Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#F5B6D0]/15">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1B171A] border border-[#F5B6D0]/25 text-xs font-semibold text-[#F5B6D0]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>KNOWLEDGE HUB NOTES MANAGEMENT SYSTEM</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#FFFFFF]">
            <TypewriterText text="Your Central Study Notes & AI Generator Hub" speed={18} />
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="px-3.5 py-2 rounded-xl text-xs font-medium text-[#C8C0C5] border border-[#F5B6D0]/20 hover:bg-[#2A2327] hover:text-[#FFFFFF] transition-colors cursor-pointer"
          >
            ← Back to Tutor Dashboard
          </button>
          <button
            type="button"
            onClick={handleCreateNew}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F5B6D0] hover:bg-[#E7A5BC] text-[#111111] text-xs sm:text-sm font-bold transition-all shadow-[0_0_16px_rgba(245,182,208,0.3)] cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Create New Note</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-[#F5B6D0]/10">
        {[
          { id: "dashboard", label: "Notes Dashboard", icon: BookOpen },
          { id: "my_notes", label: `My Notes (${notes.length})`, icon: FileText },
          { id: "all_notes", label: "All Subjects", icon: Folder },
          { id: "favorites", label: "Saved / Favourites", icon: Star },
          { id: "pinned", label: "Important & Pinned", icon: Pin },
          { id: "generator", label: "AI Notes Generator", icon: Sparkles },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id as any);
                setActiveNote(null);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? "bg-[#F5B6D0] text-[#111111] font-bold shadow-[0_0_12px_rgba(245,182,208,0.3)]"
                  : "bg-[#1B171A] text-[#C8C0C5] border border-[#F5B6D0]/15 hover:border-[#F5B6D0]/40 hover:text-[#FFFFFF]"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Note Reader Modal / View */}
      {activeNote ? (
        <section className="rounded-2xl border border-[#F5B6D0]/30 bg-[#1B171A] p-6 sm:p-8 space-y-6 shadow-2xl kh-card-glow">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#F5B6D0]/15">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-[#C8C0C5]">
                <span className="text-[#F5B6D0] font-semibold">{activeNote.subject}</span>
                <span aria-hidden="true">·</span>
                <span>{activeNote.chapter}</span>
                <span aria-hidden="true">·</span>
                <span>{activeNote.gradeLevel}</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[#FFFFFF]">
                {activeNote.title}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleToggleFavorite(activeNote.id)}
                aria-label="Toggle Favourite"
                className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                  activeNote.isFavorite
                    ? "bg-[#F5B6D0] text-[#111111] border-[#F5B6D0]"
                    : "bg-[#111111] text-[#C8C0C5] border-[#F5B6D0]/20 hover:text-[#FFFFFF]"
                }`}
              >
                <Star className="w-4 h-4 fill-current" />
              </button>
              <button
                type="button"
                onClick={() => handleTogglePin(activeNote.id)}
                aria-label="Toggle Pin"
                className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                  activeNote.isPinned
                    ? "bg-[#F5B6D0] text-[#111111] border-[#F5B6D0]"
                    : "bg-[#111111] text-[#C8C0C5] border-[#F5B6D0]/20 hover:text-[#FFFFFF]"
                }`}
              >
                <Pin className="w-4 h-4 fill-current" />
              </button>
              <button
                type="button"
                onClick={(e) => handleCopyNote(activeNote.content, activeNote.id, e)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#111111] text-xs font-medium text-[#C8C0C5] border border-[#F5B6D0]/20 hover:text-[#FFFFFF] transition-colors cursor-pointer"
              >
                {copiedId === activeNote.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#F5B6D0]" />
                    <span>Copy</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => handlePrintNote(activeNote)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#111111] text-xs font-medium text-[#C8C0C5] border border-[#F5B6D0]/20 hover:text-[#FFFFFF] transition-colors cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5 text-[#F5B6D0]" />
                <span>Print / PDF</span>
              </button>
              <button
                type="button"
                onClick={() => handleEditNote(activeNote)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#111111] text-xs font-medium text-[#C8C0C5] border border-[#F5B6D0]/20 hover:text-[#FFFFFF] transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-[#F5B6D0]" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveNote(null)}
                className="px-3.5 py-2 rounded-xl bg-[#F5B6D0] text-[#111111] text-xs font-bold hover:bg-[#E7A5BC] transition-colors cursor-pointer"
              >
                Close Reader
              </button>
            </div>
          </div>

          <div className="tutor-prose bg-[#111111] p-6 rounded-xl border border-[#F5B6D0]/15">
            <MarkdownRenderer content={activeNote.content} />
          </div>
        </section>
      ) : activeTab === "dashboard" ? (
        /* Notes Dashboard */
        <div className="space-y-8">
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Study Notes", value: notes.length, icon: FileText, tab: "my_notes" },
              { label: "Saved / Favourites", value: notes.filter((n) => n.isFavorite).length, icon: Star, tab: "favorites" },
              { label: "Important & Pinned", value: notes.filter((n) => n.isPinned).length, icon: Pin, tab: "pinned" },
              { label: "Subjects Covered", value: Object.keys(subjectCounts).length, icon: Folder, tab: "all_notes" },
            ].map((stat, i) => {
              const Icon = stat.icon;
              return (
                <div
                  key={i}
                  onClick={() => setActiveTab(stat.tab as any)}
                  className="p-5 rounded-2xl border border-[#F5B6D0]/20 bg-[#1B171A] hover:border-[#F5B6D0] transition-all cursor-pointer kh-card-glow group space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-[#C8C0C5]">{stat.label}</span>
                    <Icon className="w-4 h-4 text-[#F5B6D0] group-hover:scale-110 transition-transform" />
                  </div>
                  <div className="font-display text-3xl font-bold text-[#FFFFFF]">
                    {stat.value}
                  </div>
                </div>
              );
            })}
          </div>

          {/* AI Notes Generator CTA Banner */}
          <div className="relative p-6 sm:p-8 rounded-2xl border border-[#F5B6D0]/40 bg-gradient-to-r from-[#1B171A] to-[#2A2327] overflow-hidden shadow-xl flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#111111] text-[#F5B6D0] text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Instant AI Study Generator</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[#FFFFFF]">
                Generate Comprehensive Chapter Notes in Seconds
              </h2>
              <p className="text-sm text-[#C8C0C5]">
                Enter any subject, grade level, and topic to create structured short notes, detailed explanations, definitions, key formulas, and exam questions instantly.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab("generator")}
              className="px-6 py-3 rounded-xl bg-[#F5B6D0] hover:bg-[#E7A5BC] text-[#111111] text-sm font-bold shadow-[0_0_20px_rgba(245,182,208,0.4)] whitespace-nowrap cursor-pointer shrink-0"
            >
              Open AI Generator →
            </button>
          </div>

          {/* Recently Added Notes */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-[#FFFFFF]">
                Recently Added Notes
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab("my_notes")}
                className="text-xs font-medium text-[#F5B6D0] hover:underline cursor-pointer"
              >
                View all ({notes.length}) →
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {notes.slice(0, 6).map((note) => (
                <div
                  key={note.id}
                  onClick={() => setActiveNote(note)}
                  className="p-5 rounded-2xl border border-[#F5B6D0]/20 bg-[#1B171A] hover:border-[#F5B6D0] transition-all cursor-pointer kh-card-glow space-y-3 group flex flex-col justify-between"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#C8C0C5]">
                      <span className="text-[#F5B6D0] font-semibold truncate">{note.subject}</span>
                      <span className="truncate">{note.chapter}</span>
                    </div>
                    <h4 className="font-display text-base font-bold text-[#FFFFFF] group-hover:text-[#F5B6D0] transition-colors truncate">
                      {note.title}
                    </h4>
                    <p className="text-xs text-[#C8C0C5] line-clamp-2 leading-relaxed">
                      {note.summary || note.content.slice(0, 100)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#F5B6D0]/10 text-xs text-[#C8C0C5]">
                    <span>{note.gradeLevel}</span>
                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={(e) => handleToggleFavorite(note.id, e)}
                        aria-label="Favourite"
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          note.isFavorite ? "text-[#F5B6D0]" : "text-[#C8C0C5] hover:text-[#FFFFFF]"
                        }`}
                      >
                        <Star className="w-3.5 h-3.5 fill-current" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteNote(note.id, e)}
                        aria-label="Delete"
                        className="p-1.5 rounded-lg text-[#C8C0C5] hover:text-red-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : activeTab === "generator" ? (
        /* AI Notes Generator Workspace */
        <section className="max-w-2xl mx-auto w-full p-6 sm:p-8 rounded-2xl border border-[#F5B6D0]/30 bg-[#1B171A] space-y-6 shadow-xl kh-card-glow">
          <div className="space-y-1 text-center sm:text-left">
            <h2 className="font-display text-xl font-bold text-[#FFFFFF]">
              AI Notes Generator
            </h2>
            <p className="text-xs text-[#C8C0C5]">
              Specify your subject, grade level, chapter, and topic to let our AI build thorough revision notes for your exams.
            </p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#C8C0C5] mb-1">
                  Subject
                </label>
                <select
                  value={genSubject}
                  onChange={(e) => setGenSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#111111] border border-[#F5B6D0]/25 text-[#FFFFFF] focus:border-[#F5B6D0] focus:outline-none cursor-pointer"
                >
                  {ALL_SUBJECTS.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#C8C0C5] mb-1">
                  Class / Grade Level
                </label>
                <select
                  value={genGrade}
                  onChange={(e) => setGenGrade(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#111111] border border-[#F5B6D0]/25 text-[#FFFFFF] focus:border-[#F5B6D0] focus:outline-none cursor-pointer"
                >
                  {EDUCATION_LEVELS.map((l) => (
                    <option key={l.id} value={l.label}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#C8C0C5] mb-1">
                  Chapter Name
                </label>
                <input
                  type="text"
                  value={genChapter}
                  onChange={(e) => setGenChapter(e.target.value)}
                  placeholder="e.g. Chapter 4: Chemical Bonding"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#111111] border border-[#F5B6D0]/25 text-[#FFFFFF] focus:border-[#F5B6D0] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#C8C0C5] mb-1">
                  Notes Language
                </label>
                <select
                  value={genLang}
                  onChange={(e) => setGenLang(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#111111] border border-[#F5B6D0]/25 text-[#FFFFFF] focus:border-[#F5B6D0] focus:outline-none cursor-pointer"
                >
                  <option value="english">English</option>
                  <option value="urdu">Urdu (اردو)</option>
                  <option value="roman_urdu">Roman Urdu</option>
                  <option value="sindhi">Sindhi (سنڌي)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#C8C0C5] mb-1">
                Specific Topic / Question
              </label>
              <input
                type="text"
                value={genTopic}
                onChange={(e) => setGenTopic(e.target.value)}
                placeholder="e.g. Ionic vs Covalent bonds, properties and examples"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#111111] border border-[#F5B6D0]/25 text-[#FFFFFF] focus:border-[#F5B6D0] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleRunAIGenerator}
              disabled={isGeneratingNotes}
              className={`w-full py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer ${
                isGeneratingNotes
                  ? "bg-[#2A2327] text-[#C8C0C5] cursor-not-allowed"
                  : "bg-[#F5B6D0] hover:bg-[#E7A5BC] text-[#111111] shadow-[0_0_20px_rgba(245,182,208,0.4)]"
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{isGeneratingNotes ? "Generating AI Notes & Formulas..." : "Generate AI Notes Now"}</span>
            </button>
          </div>
        </section>
      ) : activeTab === "editor" ? (
        /* Note Editor Workspace */
        <section className="max-w-3xl mx-auto w-full p-6 sm:p-8 rounded-2xl border border-[#F5B6D0]/30 bg-[#1B171A] space-y-6 shadow-xl kh-card-glow">
          <div className="flex items-center justify-between pb-4 border-b border-[#F5B6D0]/10">
            <h2 className="font-display text-xl font-bold text-[#FFFFFF]">
              {editId ? "Edit Study Note" : "Create New Study Note"}
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab("my_notes")}
              className="text-xs text-[#C8C0C5] hover:text-[#FFFFFF] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#C8C0C5] mb-1">
                Note Title
              </label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="e.g. Photosynthesis Light & Dark Reactions"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#111111] border border-[#F5B6D0]/25 text-[#FFFFFF] focus:border-[#F5B6D0] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#C8C0C5] mb-1">Subject</label>
                <select
                  value={editSubject}
                  onChange={(e) => setEditSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl text-sm bg-[#111111] border border-[#F5B6D0]/25 text-[#FFFFFF] focus:border-[#F5B6D0] focus:outline-none cursor-pointer"
                >
                  {ALL_SUBJECTS.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#C8C0C5] mb-1">Chapter</label>
                <input
                  type="text"
                  value={editChapter}
                  onChange={(e) => setEditChapter(e.target.value)}
                  placeholder="e.g. Chapter 2"
                  className="w-full px-3 py-2 rounded-xl text-sm bg-[#111111] border border-[#F5B6D0]/25 text-[#FFFFFF] focus:border-[#F5B6D0] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#C8C0C5] mb-1">Grade Level</label>
                <input
                  type="text"
                  value={editGrade}
                  onChange={(e) => setEditGrade(e.target.value)}
                  placeholder="e.g. Intermediate"
                  className="w-full px-3 py-2 rounded-xl text-sm bg-[#111111] border border-[#F5B6D0]/25 text-[#FFFFFF] focus:border-[#F5B6D0] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#C8C0C5] mb-1">
                Content (Markdown supported, LaTeX formulas like $E=mc^2$)
              </label>
              <textarea
                rows={12}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                placeholder="Write or paste your notes here..."
                className="w-full px-4 py-3 rounded-xl text-sm font-mono bg-[#111111] border border-[#F5B6D0]/25 text-[#FFFFFF] focus:border-[#F5B6D0] focus:outline-none resize-y"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-3">
              <button
                type="button"
                onClick={() => setActiveTab("my_notes")}
                className="px-4 py-2 rounded-xl text-xs font-medium text-[#C8C0C5] border border-[#F5B6D0]/20 hover:bg-[#2A2327] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveNote}
                className="px-5 py-2.5 rounded-xl bg-[#F5B6D0] hover:bg-[#E7A5BC] text-[#111111] text-xs font-bold shadow-[0_0_12px_rgba(245,182,208,0.3)] cursor-pointer"
              >
                Save Study Note
              </button>
            </div>
          </div>
        </section>
      ) : (
        /* Notes Grid & Search View (My Notes, All Subjects, Favorites, Pinned) */
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-[#C8C0C5] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes by title, topic or keyword..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl text-xs sm:text-sm bg-[#1B171A] border border-[#F5B6D0]/25 text-[#FFFFFF] placeholder:text-[#C8C0C5]/40 focus:border-[#F5B6D0] focus:outline-none"
              />
            </div>

            {activeTab === "all_notes" && (
              <select
                value={selectedSubjectFilter}
                onChange={(e) => setSelectedSubjectFilter(e.target.value)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs sm:text-sm bg-[#1B171A] border border-[#F5B6D0]/25 text-[#FFFFFF] focus:border-[#F5B6D0] focus:outline-none cursor-pointer"
              >
                <option value="all">All Subjects ({notes.length})</option>
                {Object.keys(subjectCounts).map((subj) => (
                  <option key={subj} value={subj}>
                    {subj} ({subjectCounts[subj]})
                  </option>
                ))}
              </select>
            )}
          </div>

          {filteredNotes.length === 0 ? (
            <div className="p-12 rounded-2xl border border-[#F5B6D0]/20 bg-[#1B171A] text-center space-y-3">
              <FileText className="w-10 h-10 text-[#F5B6D0] mx-auto opacity-60" />
              <p className="text-base text-[#FFFFFF] font-medium">No notes found matching your filter.</p>
              <p className="text-xs text-[#C8C0C5]">
                Create a new note or generate one instantly with the AI Notes Generator.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredNotes.map((note) => (
                <div
                  key={note.id}
                  onClick={() => setActiveNote(note)}
                  className="p-5 rounded-2xl border border-[#F5B6D0]/20 bg-[#1B171A] hover:border-[#F5B6D0] transition-all cursor-pointer kh-card-glow space-y-3 group flex flex-col justify-between"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#C8C0C5]">
                      <span className="text-[#F5B6D0] font-semibold truncate">{note.subject}</span>
                      <span className="truncate">{note.chapter}</span>
                    </div>
                    <h4 className="font-display text-base font-bold text-[#FFFFFF] group-hover:text-[#F5B6D0] transition-colors truncate">
                      {note.title}
                    </h4>
                    <p className="text-xs text-[#C8C0C5] line-clamp-3 leading-relaxed">
                      {note.summary || note.content.slice(0, 120)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#F5B6D0]/10 text-xs text-[#C8C0C5]">
                    <span>{note.gradeLevel}</span>
                    <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={(e) => handleToggleFavorite(note.id, e)}
                        aria-label="Favourite"
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          note.isFavorite ? "text-[#F5B6D0]" : "text-[#C8C0C5] hover:text-[#FFFFFF]"
                        }`}
                      >
                        <Star className="w-3.5 h-3.5 fill-current" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleTogglePin(note.id, e)}
                        aria-label="Pin"
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          note.isPinned ? "text-[#F5B6D0]" : "text-[#C8C0C5] hover:text-[#FFFFFF]"
                        }`}
                      >
                        <Pin className="w-3.5 h-3.5 fill-current" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteNote(note.id, e)}
                        aria-label="Delete"
                        className="p-1.5 rounded-lg text-[#C8C0C5] hover:text-red-400 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
