import React, { useRef } from "react";
import { ArrowUp, ImagePlus, Square, X } from "lucide-react";
import {
  DepthPref,
  EducationLevel,
  ImageAttachment,
  LanguagePref,
  StudyMode,
} from "../types/tutor";
import { EDUCATION_LEVELS, STUDY_TOOLS } from "../data/studyConfig";

interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onStop?: () => void;
  isStreaming: boolean;
  mode: StudyMode;
  level: EducationLevel;
  language: LanguagePref;
  depth: DepthPref;
  onLevelChange: (level: EducationLevel) => void;
  onLanguageChange: (lang: LanguagePref) => void;
  onDepthChange: (depth: DepthPref) => void;
  attachment: ImageAttachment | null;
  onAttachmentChange: (attachment: ImageAttachment | null) => void;
  compact?: boolean;
  inputRef?: React.RefObject<HTMLTextAreaElement | null>;
}

export const Composer: React.FC<ComposerProps> = ({
  value,
  onChange,
  onSubmit,
  onStop,
  isStreaming,
  mode,
  level,
  language,
  depth,
  onLevelChange,
  onLanguageChange,
  onDepthChange,
  attachment,
  onAttachmentChange,
  compact = false,
  inputRef,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const currentTool = STUDY_TOOLS.find((t) => t.id === mode) ?? STUDY_TOOLS[0];

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      const base64 = result.split(",")[1];
      if (!base64) return;
      onAttachmentChange({
        mimeType: file.type,
        data: base64,
        previewUrl: result,
        name: file.name || "question-image",
      });
    };
    reader.readAsDataURL(file);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isStreaming && (value.trim() || attachment)) {
        onSubmit();
      }
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (const item of items) {
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          handleFile(file);
          break;
        }
      }
    }
  };

  const canSend = Boolean(value.trim() || attachment) && !isStreaming;

  return (
    <div className="w-full rounded-2xl border border-[#F5B6D0]/25 bg-[#1B171A] shadow-xl kh-card-glow focus-within:border-[#F5B6D0] transition-all">
      {attachment && (
        <div className="px-4 pt-3 flex items-center gap-3">
          <div className="relative inline-block">
            <img
              src={attachment.previewUrl}
              alt={attachment.name}
              referrerPolicy="no-referrer"
              className="h-16 w-16 object-cover rounded-xl border border-[#F5B6D0]/40"
            />
            <button
              type="button"
              onClick={() => onAttachmentChange(null)}
              aria-label="Remove attached image"
              className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#F5B6D0] text-[#111111] flex items-center justify-center shadow hover:bg-[#E7A5BC] cursor-pointer"
            >
              <X className="w-3.5 h-3.5 font-bold" />
            </button>
          </div>
          <span className="text-xs text-[#C8C0C5] truncate max-w-[200px]">
            {attachment.name}
          </span>
        </div>
      )}

      <div className="px-4 pt-3.5 pb-2">
        <textarea
          ref={inputRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          dir="auto"
          rows={compact ? 2 : 3}
          placeholder={currentTool.placeholder}
          aria-label="Ask your study question"
          className={`w-full resize-none bg-transparent text-[#FFFFFF] placeholder:text-[#C8C0C5]/50 focus:outline-none text-[15px] sm:text-base leading-relaxed ${
            compact ? "min-h-[54px] max-h-44" : "min-h-[88px] max-h-56"
          }`}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 border-t border-[#F5B6D0]/10">
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#C8C0C5] hover:text-[#FFFFFF] hover:bg-[#2A2327] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            title="Upload or paste an image of a math problem or homework question"
          >
            <ImagePlus className="w-4 h-4 shrink-0 text-[#F5B6D0]" />
            <span>Photo / Image</span>
          </button>

          <select
            value={level}
            onChange={(e) => onLevelChange(e.target.value as EducationLevel)}
            aria-label="Educational level"
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#111111] text-[#C8C0C5] border border-[#F5B6D0]/20 focus:border-[#F5B6D0] focus:outline-none cursor-pointer"
          >
            {EDUCATION_LEVELS.map((lvl) => (
              <option key={lvl.id} value={lvl.id}>
                {lvl.label}
              </option>
            ))}
          </select>

          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as LanguagePref)}
            aria-label="Response language"
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#111111] text-[#C8C0C5] border border-[#F5B6D0]/20 focus:border-[#F5B6D0] focus:outline-none cursor-pointer"
          >
            <option value="auto">Lang: Auto (EN / اردو / Roman / سنڌي)</option>
            <option value="english">Lang: English</option>
            <option value="urdu">Lang: اردو (Urdu)</option>
            <option value="roman_urdu">Lang: Roman Urdu</option>
            <option value="sindhi">Lang: سنڌي (Sindhi)</option>
          </select>

          <select
            value={depth}
            onChange={(e) => onDepthChange(e.target.value as DepthPref)}
            aria-label="Answer length"
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-[#111111] text-[#C8C0C5] border border-[#F5B6D0]/20 focus:border-[#F5B6D0] focus:outline-none cursor-pointer"
          >
            <option value="auto">Format: Auto</option>
            <option value="short">Format: Short Answer</option>
            <option value="detailed">Format: Detailed</option>
          </select>
        </div>

        <div className="flex items-center gap-2 shrink-0 ml-auto">
          {!compact && !value.trim() && (
            <button
              type="button"
              onClick={() => onChange(currentTool.samplePrompt)}
              className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg text-xs font-medium text-[#F5B6D0] hover:bg-[#2A2327] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Try example
            </button>
          )}

          {isStreaming ? (
            <button
              type="button"
              onClick={onStop}
              aria-label="Stop generating"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#F5B6D0] text-[#111111] text-xs font-bold hover:bg-[#E7A5BC] transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Stop</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onSubmit}
              disabled={!canSend}
              aria-label="Send question"
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                canSend
                  ? "bg-[#F5B6D0] hover:bg-[#E7A5BC] text-[#111111] shadow-[0_0_14px_rgba(245,182,208,0.3)] cursor-pointer"
                  : "bg-[#2A2327] text-[#C8C0C5]/40 cursor-not-allowed"
              }`}
            >
              <span>Send</span>
              <ArrowUp className="w-4 h-4 shrink-0" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
