import React, { useMemo, useState } from "react";
import { ArrowLeft, Search, X } from "lucide-react";
import {
  ALL_SUBJECTS,
  EDUCATION_LEVELS,
  SUBJECT_CATEGORIES,
  SUBJECT_TOOLS,
} from "../data/studyConfig";
import {
  EducationLevel,
  StudyMode,
  SubjectCategoryId,
  SubjectItem,
  SubjectToolConfig,
} from "../types/tutor";
import { AccountingModule } from "./AccountingModule";

interface SubjectWorkspaceProps {
  selectedSubject: SubjectItem | null;
  onSelectSubject: (subject: SubjectItem | null) => void;
  level: EducationLevel;
  onLevelChange: (level: EducationLevel) => void;
  onRunSubjectTool: (
    prompt: string,
    mode: StudyMode,
    subjectName: string,
    autoSend: boolean
  ) => void;
}

export const SubjectWorkspace: React.FC<SubjectWorkspaceProps> = ({
  selectedSubject,
  onSelectSubject,
  level,
  onLevelChange,
  onRunSubjectTool,
}) => {
  const [activeCategory, setActiveCategory] = useState<SubjectCategoryId | "all">("science");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [topicInput, setTopicInput] = useState<string>("");

  const filteredSubjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_SUBJECTS.filter((subj) => {
      if (q) {
        return subj.name.toLowerCase().includes(q) || subj.sampleTopic.toLowerCase().includes(q);
      }
      if (activeCategory === "all") return true;
      return subj.category === activeCategory;
    });
  }, [activeCategory, searchQuery]);

  const handleOpenSubject = (subject: SubjectItem) => {
    setTopicInput("");
    onSelectSubject(subject);
  };

  const handleToolClick = (tool: SubjectToolConfig) => {
    if (!selectedSubject) return;
    const customTopic = topicInput.trim();
    const effectiveTopic = customTopic || selectedSubject.sampleTopic;
    const prompt = tool.buildPrompt(selectedSubject.name, effectiveTopic);
    onRunSubjectTool(prompt, tool.mappedMode, selectedSubject.name, Boolean(customTopic));
  };

  if (selectedSubject?.id === "accounting") {
    return (
      <AccountingModule
        onBack={() => onSelectSubject(null)}
        level={level}
        onLevelChange={onLevelChange}
        onRunAccountingTool={(prompt, toolMode, autoSend) =>
          onRunSubjectTool(prompt, toolMode, "Accounting", autoSend)
        }
      />
    );
  }

  if (selectedSubject) {
    const categoryLabel =
      SUBJECT_CATEGORIES.find((c) => c.id === selectedSubject.category)?.label ?? "Subject";

    return (
      <section
        className="rounded-2xl border border-[#F5B6D0]/25 bg-[#1B171A] p-5 sm:p-6 space-y-5 shadow-xl kh-card-glow"
        aria-label={`${selectedSubject.name} study tools`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#F5B6D0]/10">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2 text-xs text-[#C8C0C5]">
              <span className="text-[#F5B6D0]">{categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>13 Subject Study Tools</span>
            </div>
            <h2 className="font-display text-xl font-bold text-[#FFFFFF] truncate">
              {selectedSubject.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onSelectSubject(null)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#C8C0C5] border border-[#F5B6D0]/20 hover:bg-[#2A2327] hover:text-[#FFFFFF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#F5B6D0]" />
            <span>All Subjects</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label
              htmlFor="subject-topic-input"
              className="block text-xs font-medium text-[#C8C0C5] mb-1"
            >
              Chapter, Topic, or Exercise (optional — leave blank to preview sample)
            </label>
            <input
              id="subject-topic-input"
              type="text"
              dir="auto"
              value={topicInput}
              onChange={(e) => setTopicInput(e.target.value)}
              placeholder={`e.g. ${selectedSubject.sampleTopic}`}
              className="w-full px-3.5 py-2 rounded-xl text-sm bg-[#111111] border border-[#F5B6D0]/20 text-[#FFFFFF] placeholder:text-[#C8C0C5]/40 focus:border-[#F5B6D0] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="subject-level-select"
              className="block text-xs font-medium text-[#C8C0C5] mb-1"
            >
              Educational Level
            </label>
            <select
              id="subject-level-select"
              value={level}
              onChange={(e) => onLevelChange(e.target.value as EducationLevel)}
              className="w-full px-3 py-2 rounded-xl text-sm bg-[#111111] border border-[#F5B6D0]/20 text-[#FFFFFF] focus:border-[#F5B6D0] focus:outline-none cursor-pointer"
            >
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl.id} value={lvl.id}>
                  {lvl.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-xs text-[#C8C0C5]">
            {topicInput.trim()
              ? `Click any tool to generate immediately for "${topicInput.trim()}":`
              : "Click any study tool to prepare a prompt in the tutor box:"}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
            {SUBJECT_TOOLS.map((tool) => (
              <button
                key={tool.id}
                type="button"
                onClick={() => handleToolClick(tool)}
                className="text-left px-3.5 py-2.5 rounded-xl border border-[#F5B6D0]/15 bg-[#111111] hover:border-[#F5B6D0] hover:bg-[#2A2327] text-[#FFFFFF] text-xs sm:text-sm font-medium transition-all whitespace-nowrap truncate cursor-pointer kh-card-glow"
              >
                {tool.label}
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-4 pb-4" aria-labelledby="all-subjects-heading">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2
            id="all-subjects-heading"
            className="font-display text-base font-semibold text-[#FFFFFF]"
          >
            All Subjects Learning System
          </h2>
          <p className="text-xs text-[#C8C0C5]">
            {ALL_SUBJECTS.length} subjects · School, College, University & Board Exam Prep · Or simply ask any question above for automatic detection
          </p>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={() => {
              const acct = ALL_SUBJECTS.find((s) => s.id === "accounting");
              if (acct) handleOpenSubject(acct);
            }}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-[#F5B6D0] hover:bg-[#E7A5BC] text-[#111111] transition-all shadow-[0_0_12px_rgba(245,182,208,0.25)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Accounting Module
          </button>

          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-[#C8C0C5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search any subject..."
              aria-label="Search any subject"
              className="w-full pl-9 pr-8 py-2 rounded-xl text-xs sm:text-sm bg-[#1B171A] border border-[#F5B6D0]/20 text-[#FFFFFF] placeholder:text-[#C8C0C5]/40 focus:border-[#F5B6D0] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear subject search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#C8C0C5] hover:text-[#FFFFFF] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      {!searchQuery.trim() && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {SUBJECT_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                activeCategory === cat.id
                  ? "bg-[#F5B6D0] text-[#111111] font-semibold shadow-[0_0_12px_rgba(245,182,208,0.25)]"
                  : "bg-[#1B171A] text-[#C8C0C5] border border-[#F5B6D0]/15 hover:border-[#F5B6D0]/40 hover:text-[#FFFFFF]"
              }`}
            >
              {cat.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer ${
              activeCategory === "all"
                ? "bg-[#F5B6D0] text-[#111111] font-semibold shadow-[0_0_12px_rgba(245,182,208,0.25)]"
                : "bg-[#1B171A] text-[#C8C0C5] border border-[#F5B6D0]/15 hover:border-[#F5B6D0]/40 hover:text-[#FFFFFF]"
            }`}
          >
            View All ({ALL_SUBJECTS.length})
          </button>
        </div>
      )}

      {/* Subject Grid */}
      {filteredSubjects.length === 0 ? (
        <div className="p-6 rounded-2xl border border-[#F5B6D0]/20 bg-[#1B171A] text-center">
          <p className="text-sm text-[#C8C0C5]">
            No matching subject in the directory — just type your question in the box above and the AI tutor will answer it directly.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {filteredSubjects.map((subject) => (
            <button
              key={subject.id}
              type="button"
              onClick={() => handleOpenSubject(subject)}
              className="text-left p-3.5 rounded-2xl border border-[#F5B6D0]/15 bg-[#1B171A] hover:border-[#F5B6D0] transition-all cursor-pointer kh-card-glow group"
            >
              <div className="text-sm font-semibold text-[#FFFFFF] group-hover:text-[#F5B6D0] transition-colors truncate">
                {subject.name}
              </div>
              <div className="text-xs text-[#C8C0C5]/80 mt-0.5 truncate">
                {subject.sampleTopic}
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
};
