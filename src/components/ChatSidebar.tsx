import React from "react";
import { MessageSquarePlus, Trash2, X, PanelLeftClose, History } from "lucide-react";
import { ChatSession } from "../types/tutor";
import { STUDY_TOOLS } from "../data/studyConfig";

interface ChatSidebarProps {
  sessions: ChatSession[];
  activeSessionId: string;
  isOpen: boolean;
  onClose: () => void;
  onNewChat: () => void;
  onSelectSession: (id: string) => void;
  onDeleteSession: (id: string) => void;
  onClearAllHistory: () => void;
}

function formatRelativeTime(timestamp: number): string {
  const diffMin = Math.floor((Date.now() - timestamp) / 60000);
  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  const diffDays = Math.floor(diffHrs / 24);
  return `${diffDays}d ago`;
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  sessions,
  activeSessionId,
  isOpen,
  onClose,
  onNewChat,
  onSelectSession,
  onDeleteSession,
  onClearAllHistory,
}) => {
  const getModeLabel = (modeId: string) =>
    STUDY_TOOLS.find((t) => t.id === modeId)?.label ?? "Study Chat";

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#1B171A] border-r border-[#F5B6D0]/15 w-72 shrink-0">
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-[#F5B6D0]/12">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <History className="w-4 h-4 text-[#F5B6D0]" />
          <span>Chat History</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close history sidebar"
          className="p-2 rounded-lg text-[#C8C0C5] hover:text-white hover:bg-[#111111] transition-colors cursor-pointer"
        >
          <PanelLeftClose className="w-4 h-4 hidden lg:block" />
          <X className="w-4 h-4 lg:hidden" />
        </button>
      </div>

      <div className="p-3 border-b border-[#F5B6D0]/12">
        <button
          type="button"
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#F5B6D0] hover:bg-[#E7A5BC] text-[#111111] text-sm font-semibold transition-colors whitespace-nowrap shadow-[0_0_20px_-6px_rgba(245,182,208,0.45)] cursor-pointer"
        >
          <MessageSquarePlus className="w-4 h-4 shrink-0" />
          <span>New Chat</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 py-2 space-y-1">
        {sessions.length === 0 ? (
          <div className="px-3 py-8 text-center">
            <p className="text-sm text-[#C8C0C5]">
              No saved study sessions yet.
            </p>
            <p className="text-xs text-[#C8C0C5]/70 mt-1">
              Ask your first question to start building your study log.
            </p>
          </div>
        ) : (
          sessions.map((session) => {
            const isActive = session.id === activeSessionId;
            return (
              <div
                key={session.id}
                className={`group flex items-start justify-between gap-2 rounded-lg px-3 py-2.5 border transition-colors ${
                  isActive
                    ? "bg-[#111111] border-[#F5B6D0]/45 text-white shadow-[0_0_16px_-6px_rgba(245,182,208,0.28)]"
                    : "border-transparent text-[#C8C0C5] hover:bg-[#111111]/70 hover:text-white hover:border-[#F5B6D0]/15"
                }`}
              >
                <button
                  type="button"
                  onClick={() => onSelectSession(session.id)}
                  className="flex-1 min-w-0 text-left cursor-pointer"
                >
                  <p className="text-sm font-medium truncate leading-snug text-white">
                    {session.title}
                  </p>
                  <div className="flex items-center gap-1.5 text-xs text-[#C8C0C5] mt-0.5 truncate">
                    <span className="truncate text-[#F5B6D0]/90">
                      {session.subjectName || getModeLabel(session.mode)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular shrink-0">
                      {formatRelativeTime(session.updatedAt)}
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteSession(session.id);
                  }}
                  aria-label={`Delete ${session.title}`}
                  className="p-1.5 rounded-md text-[#C8C0C5]/70 hover:text-[#F5B6D0] opacity-75 lg:opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity shrink-0 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>

      <div className="p-3 border-t border-[#F5B6D0]/12 flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-[#C8C0C5] truncate">
          KNOWLEDGE HUB
        </span>

        {sessions.length > 0 && (
          <button
            type="button"
            onClick={onClearAllHistory}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#C8C0C5] hover:text-[#F5B6D0] hover:bg-[#111111] transition-colors whitespace-nowrap cursor-pointer"
          >
            Clear All
          </button>
        )}
      </div>
    </div>
  );

  if (!isOpen) {
    return null;
  }

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/65 backdrop-blur-[1px] lg:hidden"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="fixed inset-y-0 left-0 z-50 lg:static lg:z-auto h-full">
        {sidebarContent}
      </aside>
    </>
  );
};
