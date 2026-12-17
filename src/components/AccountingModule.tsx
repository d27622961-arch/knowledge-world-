import React, { useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, AlertTriangle, Search } from "lucide-react";
import {
  ACCOUNTING_LEARNING_FEATURES,
  ACCOUNTING_TOPICS,
  DEBIT_CREDIT_RULES_TABLE,
  EDUCATION_LEVELS,
} from "../data/studyConfig";
import { EducationLevel, StudyMode } from "../types/tutor";

interface AccountingModuleProps {
  onBack: () => void;
  level: EducationLevel;
  onLevelChange: (level: EducationLevel) => void;
  onRunAccountingTool: (
    prompt: string,
    mode: StudyMode,
    autoSend: boolean
  ) => void;
}

export const AccountingModule: React.FC<AccountingModuleProps> = ({
  onBack,
  level,
  onLevelChange,
  onRunAccountingTool,
}) => {
  const [activeTab, setActiveTab] = useState<"curriculum" | "interactive_lab">("curriculum");
  const [topicSearch, setTopicSearch] = useState<string>("");
  const [selectedTopicId, setSelectedTopicId] = useState<string>(ACCOUNTING_TOPICS[0].id);
  const [problemInput, setProblemInput] = useState<string>("");

  // Interactive Accounting Equation state
  const [assetsVal, setAssetsVal] = useState<number>(50000);
  const [liabilitiesVal, setLiabilitiesVal] = useState<number>(15000);
  const [capitalVal, setCapitalVal] = useState<number>(35000);

  const selectedTopic =
    ACCOUNTING_TOPICS.find((t) => t.id === selectedTopicId) ?? ACCOUNTING_TOPICS[0];

  const filteredTopics = useMemo(() => {
    const q = topicSearch.trim().toLowerCase();
    if (!q) return ACCOUNTING_TOPICS;
    return ACCOUNTING_TOPICS.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.sampleProblem.toLowerCase().includes(q) ||
        String(t.number).includes(q)
    );
  }, [topicSearch]);

  const handleFeatureClick = (featureId: string, useSampleIfEmpty = false) => {
    const feature = ACCOUNTING_LEARNING_FEATURES.find((f) => f.id === featureId);
    if (!feature) return;
    const custom = problemInput.trim();
    const effective = custom || selectedTopic.sampleProblem;
    const prompt = feature.buildPrompt(selectedTopic.title, effective);
    const shouldAutoSend = Boolean(custom) || useSampleIfEmpty;
    onRunAccountingTool(prompt, feature.mappedMode, shouldAutoSend);
  };

  const rightSideTotal = liabilitiesVal + capitalVal;
  const equationDiff = assetsVal - rightSideTotal;
  const isBalanced = equationDiff === 0;

  return (
    <section
      className="rounded-2xl border border-[#F5B6D0]/25 bg-[#1B171A] p-5 sm:p-6 space-y-5 shadow-xl kh-card-glow"
      aria-label="Accounting Complete Subject Module"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#F5B6D0]/10">
        <div className="space-y-0.5 min-w-0">
          <div className="flex items-center gap-2 text-xs text-[#C8C0C5]">
            <span className="text-[#F5B6D0]">Complete Subject Module</span>
            <span aria-hidden="true">·</span>
            <span>27 Topics</span>
            <span aria-hidden="true">·</span>
            <span>13 Study Features</span>
          </div>
          <h2 className="font-display text-xl font-bold text-[#FFFFFF]">
            Accounting
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center p-1 rounded-xl bg-[#111111] border border-[#F5B6D0]/15">
            <button
              type="button"
              onClick={() => setActiveTab("curriculum")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "curriculum"
                  ? "bg-[#F5B6D0] text-[#111111] font-semibold shadow-xs"
                  : "text-[#C8C0C5] hover:text-[#FFFFFF]"
              }`}
            >
              27 Topics & Tools
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("interactive_lab")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                activeTab === "interactive_lab"
                  ? "bg-[#F5B6D0] text-[#111111] font-semibold shadow-xs"
                  : "text-[#C8C0C5] hover:text-[#FFFFFF]"
              }`}
            >
              Equation & Dr/Cr Lab
            </button>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#C8C0C5] border border-[#F5B6D0]/20 hover:bg-[#2A2327] hover:text-[#FFFFFF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#F5B6D0]" />
            <span>All Subjects</span>
          </button>
        </div>
      </div>

      {activeTab === "curriculum" ? (
        <div className="space-y-5">
          {/* Topic Search + Level */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2 relative">
              <Search className="w-4 h-4 text-[#C8C0C5] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={topicSearch}
                onChange={(e) => setTopicSearch(e.target.value)}
                placeholder="Search 27 Accounting topics (e.g. Depreciation, Trial Balance, BRS)..."
                aria-label="Search Accounting topics"
                className="w-full pl-9 pr-3 py-2 rounded-xl text-xs sm:text-sm bg-[#111111] border border-[#F5B6D0]/20 text-[#FFFFFF] placeholder:text-[#C8C0C5]/40 focus:border-[#F5B6D0] focus:outline-none"
              />
            </div>

            <select
              value={level}
              onChange={(e) => onLevelChange(e.target.value as EducationLevel)}
              aria-label="Accounting educational level"
              className="w-full px-3 py-2 rounded-xl text-xs sm:text-sm bg-[#111111] border border-[#F5B6D0]/20 text-[#FFFFFF] focus:border-[#F5B6D0] focus:outline-none cursor-pointer"
            >
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl.id} value={lvl.id}>
                  {lvl.label}
                </option>
              ))}
            </select>
          </div>

          {/* All 27 Accounting Topics Grid */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#C8C0C5]">
              <span>Select an Accounting Topic ({filteredTopics.length} of 27)</span>
              <span className="text-[#F5B6D0]">Selected: {selectedTopic.number}. {selectedTopic.title}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 max-h-64 overflow-y-auto pr-1">
              {filteredTopics.map((topic) => {
                const isSelected = topic.id === selectedTopic.id;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => setSelectedTopicId(topic.id)}
                    className={`text-left px-3 py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer truncate kh-card-glow ${
                      isSelected
                        ? "bg-[#F5B6D0] text-[#111111] font-semibold border-[#F5B6D0] shadow-sm"
                        : "bg-[#111111] text-[#C8C0C5] border-[#F5B6D0]/15 hover:border-[#F5B6D0]/40 hover:text-[#FFFFFF]"
                    }`}
                  >
                    <span className="font-mono-tabular mr-1.5 opacity-80">
                      {String(topic.number).padStart(2, "0")}.
                    </span>
                    <span>{topic.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Problem / Transaction Input */}
          <div className="p-4 rounded-2xl bg-[#111111] border border-[#F5B6D0]/20 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-[#FFFFFF]">
                  {String(selectedTopic.number).padStart(2, "0")}. {selectedTopic.title}
                </div>
                <p className="text-xs text-[#C8C0C5] mt-0.5">
                  Sample: {selectedTopic.sampleProblem}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setProblemInput(selectedTopic.sampleProblem)}
                className="px-2.5 py-1 rounded-md text-xs font-medium text-[#F5B6D0] hover:bg-[#2A2327] transition-colors whitespace-nowrap cursor-pointer"
              >
                Load sample problem
              </button>
            </div>

            <textarea
              dir="auto"
              rows={2}
              value={problemInput}
              onChange={(e) => setProblemInput(e.target.value)}
              placeholder={`Enter your ${selectedTopic.title} transaction, numerical figures, or question...`}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#1B171A] border border-[#F5B6D0]/20 text-[#FFFFFF] placeholder:text-[#C8C0C5]/40 focus:border-[#F5B6D0] focus:outline-none resize-y"
            />
          </div>

          {/* All 13 Accounting Learning Features */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#C8C0C5]">
                Accounting Learning Features (click any feature to generate step-by-step solutions)
              </span>
              <button
                type="button"
                onClick={() => handleFeatureClick("numerical_solutions", true)}
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#F5B6D0] hover:bg-[#E7A5BC] text-[#111111] transition-all shadow-[0_0_12px_rgba(245,182,208,0.25)] whitespace-nowrap cursor-pointer"
              >
                Solve Sample Immediately
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
              {ACCOUNTING_LEARNING_FEATURES.map((feature) => (
                <button
                  key={feature.id}
                  type="button"
                  onClick={() => handleFeatureClick(feature.id, Boolean(problemInput.trim()))}
                  className="text-left px-3.5 py-2.5 rounded-xl border border-[#F5B6D0]/15 bg-[#111111] hover:border-[#F5B6D0] hover:bg-[#2A2327] text-[#FFFFFF] text-xs font-medium transition-all whitespace-nowrap truncate cursor-pointer kh-card-glow"
                >
                  {feature.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Interactive Accounting Equation Explorer */}
          <div className="p-4 rounded-2xl bg-[#111111] border border-[#F5B6D0]/20 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-[#FFFFFF]">
                  Interactive Accounting Equation Checker
                </h3>
                <p className="text-xs text-[#C8C0C5]">
                  Assets = Liabilities + Capital · Test transactions and verify balance in real time
                </p>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-medium">
                {isBalanced ? (
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Balanced</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-amber-400 font-semibold">
                    <AlertTriangle className="w-4 h-4" />
                    <span className="font-mono-tabular">
                      Difference: {equationDiff > 0 ? `+${equationDiff}` : equationDiff}
                    </span>
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#C8C0C5] mb-1">
                  Total Assets ($)
                </label>
                <input
                  type="number"
                  value={assetsVal}
                  onChange={(e) => setAssetsVal(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl text-sm font-mono-tabular bg-[#1B171A] border border-[#F5B6D0]/20 text-[#FFFFFF] focus:border-[#F5B6D0] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#C8C0C5] mb-1">
                  Total Liabilities ($)
                </label>
                <input
                  type="number"
                  value={liabilitiesVal}
                  onChange={(e) => setLiabilitiesVal(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl text-sm font-mono-tabular bg-[#1B171A] border border-[#F5B6D0]/20 text-[#FFFFFF] focus:border-[#F5B6D0] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#C8C0C5] mb-1">
                  Owner&apos;s Capital ($)
                </label>
                <input
                  type="number"
                  value={capitalVal}
                  onChange={(e) => setCapitalVal(Number(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl text-sm font-mono-tabular bg-[#1B171A] border border-[#F5B6D0]/20 text-[#FFFFFF] focus:border-[#F5B6D0] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAssetsVal((v) => v + 10000);
                    setLiabilitiesVal((v) => v + 10000);
                  }}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-medium bg-[#1B171A] text-[#C8C0C5] border border-[#F5B6D0]/20 hover:border-[#F5B6D0] hover:text-[#FFFFFF] transition-colors cursor-pointer"
                >
                  + Buy Equipment $10k on Credit
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAssetsVal((v) => v - 2000);
                    setCapitalVal((v) => v - 2000);
                  }}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-medium bg-[#1B171A] text-[#C8C0C5] border border-[#F5B6D0]/20 hover:border-[#F5B6D0] hover:text-[#FFFFFF] transition-colors cursor-pointer"
                >
                  - Pay Rent $2k Cash
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  onRunAccountingTool(
                    `Explain this Accounting Equation state step by step and show a formatted Balance Sheet summary: Assets = $${assetsVal}, Liabilities = $${liabilitiesVal}, Capital = $${capitalVal}.`,
                    "math",
                    true
                  )
                }
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#F5B6D0] hover:bg-[#E7A5BC] text-[#111111] transition-all shadow-[0_0_12px_rgba(245,182,208,0.25)] whitespace-nowrap cursor-pointer"
              >
                Explain Equation with AI
              </button>
            </div>
          </div>

          {/* Interactive Debit & Credit Rules Table */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[#FFFFFF]">
                Debit &amp; Credit Rules Reference Table
              </h3>
              <span className="text-xs text-[#C8C0C5]">
                Click any account type to practice journal entries
              </span>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#F5B6D0]/20">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="bg-[#111111] text-[#F5B6D0] border-b border-[#F5B6D0]/20">
                    <th className="px-3.5 py-2.5 font-semibold">Account Type</th>
                    <th className="px-3.5 py-2.5 font-semibold">Examples</th>
                    <th className="px-3.5 py-2.5 font-semibold">Increase</th>
                    <th className="px-3.5 py-2.5 font-semibold">Decrease</th>
                    <th className="px-3.5 py-2.5 font-semibold">Practice</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F5B6D0]/10 bg-[#111111]">
                  {DEBIT_CREDIT_RULES_TABLE.map((row) => (
                    <tr key={row.type} className="hover:bg-[#1B171A]/50 transition-colors">
                      <td className="px-3.5 py-2.5 font-semibold text-[#FFFFFF] whitespace-nowrap">
                        {row.type}
                      </td>
                      <td className="px-3.5 py-2.5 text-[#C8C0C5]">
                        {row.examples}
                      </td>
                      <td className="px-3.5 py-2.5 font-mono-tabular text-emerald-400 whitespace-nowrap font-medium">
                        {row.increase}
                      </td>
                      <td className="px-3.5 py-2.5 font-mono-tabular text-[#C8C0C5] whitespace-nowrap">
                        {row.decrease}
                      </td>
                      <td className="px-3.5 py-2.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() =>
                            onRunAccountingTool(
                              `Explain Debit & Credit rules for ${row.type} accounts (${row.examples}) with 3 practical Journal Entries in a proper Markdown table.`,
                              "homework",
                              true
                            )
                          }
                          className="text-xs font-semibold text-[#F5B6D0] hover:underline cursor-pointer"
                        >
                          Practice Entries
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
