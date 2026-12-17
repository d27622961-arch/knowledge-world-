import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const FAST_MODEL = "gemini-3.5-flash-lite";
const REQUEST_TIMEOUT_MS = 45000;

type StudyMode =
  | "ask"
  | "math"
  | "explain"
  | "homework"
  | "quiz"
  | "mcq"
  | "exam"
  | "summarize"
  | "translate"
  | "define"
  | "compare";

type EducationLevel =
  | "auto"
  | "primary"
  | "middle"
  | "matric"
  | "intermediate"
  | "o_levels"
  | "a_levels"
  | "college"
  | "university"
  | "advanced";

type LanguagePref = "auto" | "english" | "urdu" | "roman_urdu" | "sindhi";
type DepthPref = "auto" | "short" | "detailed";

interface HistoryTurn {
  role: "user" | "assistant";
  text: string;
}

interface TutorStreamRequest {
  prompt: string;
  mode?: StudyMode;
  subject?: string;
  level?: EducationLevel;
  language?: LanguagePref;
  depth?: DepthPref;
  history?: HistoryTurn[];
  image?: {
    mimeType: string;
    data: string;
  };
}

let cachedAiClient: GoogleGenAI | null = null;
let cachedApiKey: string | undefined;

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  if (!cachedAiClient || cachedApiKey !== apiKey) {
    cachedAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });
    cachedApiKey = apiKey;
  }
  return cachedAiClient;
}

function detectSubjectFast(prompt: string, explicitSubject?: string, mode?: StudyMode): string {
  if (explicitSubject && explicitSubject.trim() && explicitSubject !== "auto") {
    return explicitSubject.trim();
  }
  const p = prompt.toLowerCase();

  if (/\b(newton|velocity|acceleration|ohm|force|momentum|gravity|thermodynamics|optics|circuit|voltage|quantum|friction)\b/i.test(p)) {
    return "Physics";
  }
  if (/\b(acid|base|ph scale|periodic table|molecule|atom|covalent|ionic|molar|valence|chemical reaction|alkane|titration)\b/i.test(p)) {
    return "Chemistry";
  }
  if (/\b(photosynthesis|mitosis|meiosis|cell|dna|rna|enzyme|respiration|nervous system|biology|organism|genetics|heart|kidney)\b/i.test(p)) {
    return "Biology";
  }
  if (/\b(islamiat|islam|quran|surah|ayah|hadith|sunnah|nabi|prophet|namaz|zakat|roza|hajj|khulafa|sahaba)\b/i.test(p)) {
    return /\b(quran|surah|ayah)\b/i.test(p)
      ? "Quran Studies"
      : /\b(hadith|sunnah|bukhari|muslim)\b/i.test(p)
        ? "Hadith Studies"
        : "Islamiat";
  }
  if (/\b(pakistan|aain|constitution of pakistan|1940|1947|quaid|iqbal|indus|two nation|two-nation|p\.?st)\b/i.test(p)) {
    return "Pakistan Studies (P.St)";
  }
  if (/\b(fa'il|maf'ool|fail|ism|harf|urdu grammar|tashreeh|mazmoon|ghazal|nazm)\b/i.test(p)) {
    return "Urdu Grammar";
  }
  if (/\b(sindhi|سنڌي|سمجهايو)\b/i.test(p)) {
    return "Sindhi";
  }
  if (/\b(ms excel|excel|vlookup|pivot table|spreadsheet)\b/i.test(p)) {
    return "MS Excel";
  }
  if (/\b(ms word|mail merge|word document)\b/i.test(p)) {
    return "MS Word";
  }
  if (/\b(powerpoint|slide master|pptx)\b/i.test(p)) {
    return "MS PowerPoint";
  }
  if (/\b(python|javascript|html|css|sql|algorithm|array|loop|function|artificial intelligence|machine learning|cybersecurity|osi model|tcp\/ip|ram|rom|cpu)\b/i.test(p)) {
    return "Computer & Technology";
  }
  if (
    /\b(accounting|accountancy|journal entr|general ledger|trial balance|cash book|bank reconciliation|brs|subsidiary book|depreciation|adjusting entr|final accounts|trading account|profit and loss|balance sheet|financial statement|partnership accounting|company accounts|forfeiture of shares|cost accounting|cost sheet|management accounting|break[- ]even|financial accounting|taxation|auditing|accounting ratio|current ratio|quick ratio|budgeting|debit and credit|accounting equation|assets.*liabilities|contra entry)\b/i.test(
      p
    )
  ) {
    return "Accounting";
  }
  if (/\b(integral|derivative|calculus|matrix|matrices|trigonometry|algebra|quadratic|geometry|percentage|table of|ka table|%\s*of|mean|median|probability|\d+\s*[\+\-\*\/\^%]\s*\d+)\b/i.test(p) || mode === "math") {
    return "Mathematics";
  }
  if (/\b(demand|supply|inflation|gdp|commerce|business)\b/i.test(p)) {
    return "Economics & Commerce";
  }
  if (/\b(grammar|tense|noun|verb|adjective|active voice|passive voice|essay|comprehension|vocabulary)\b/i.test(p)) {
    return "English Grammar";
  }
  if (/\b(history|world war|civilization|geography|climate|tectonic|sociology|psychology|political science)\b/i.test(p)) {
    return "Social Science";
  }
  return "General Knowledge";
}

function classifyComplexity(
  prompt: string,
  mode: StudyMode,
  hasImage: boolean
): "minimal" | "low" {
  if (hasImage) return "low";
  if (mode === "exam" || mode === "homework" || mode === "quiz" || mode === "mcq") {
    return "low";
  }

  const trimmed = prompt.trim();
  if (
    mode === "define" ||
    mode === "translate" ||
    mode === "summarize" ||
    trimmed.length <= 140
  ) {
    const isAdvancedMathOrCode =
      /\b(integral|derivative|differential|matrix|determinant|eigenvalue|prove|theorem|calculus|probability distribution|algorithm|debug)\b/i.test(
        trimmed
      );
    if (!isAdvancedMathOrCode) {
      return "minimal";
    }
  }

  if (mode === "math") {
    return trimmed.length > 160 ? "low" : "minimal";
  }

  return "minimal";
}

function buildSystemInstruction(
  mode: StudyMode,
  language: LanguagePref,
  depth: DepthPref,
  level: EducationLevel,
  subjectHint: string
): string {
  const languageDirective: Record<LanguagePref, string> = {
    auto: "Match the student's language automatically (English, Urdu اردو, Roman Urdu, or Sindhi سنڌي) unless another language is requested.",
    english: "Reply in clear English.",
    urdu: "Reply in clear Urdu (اردو script) with standard math/code notation.",
    roman_urdu: "Reply in clear Roman Urdu (Latin script) with standard math/code notation.",
    sindhi: "Reply in clear, accurate Sindhi (سنڌي script) with standard math/code notation.",
  };

  const depthDirective: Record<DepthPref, string> = {
    auto: "Give short, immediate answers for simple questions and clear structured explanations for complex topics.",
    short: "Keep the answer concise and direct.",
    detailed: "Provide a thorough explanation with clear steps, textbook alignment, and examples.",
  };

  const levelDirective: Record<EducationLevel, string> = {
    auto: "Adapt difficulty naturally to the question's context.",
    primary: "Tailor for Primary School (Grades 1-5): simple everyday words, friendly examples, short sentences.",
    middle: "Tailor for Middle School (Grades 6-8): clear foundational concepts and relatable examples.",
    matric: "Tailor for Matric (Grades 9-10 / Board Exams): textbook-aligned definitions, clear headings, short/long exam style, and board formulas.",
    intermediate: "Tailor for Intermediate (FSc / FA / ICS / ICom, Grades 11-12): board-exam depth, derivations, key points, and conceptual clarity.",
    o_levels: "Tailor for Cambridge O Levels: concise marking-scheme keywords, clear reasoning, and structured points.",
    a_levels: "Tailor for Cambridge A Levels: analytical rigor, precise technical terminology, and multi-step problem solving.",
    college: "Tailor for College level: comprehensive conceptual depth, practical examples, and structured analysis.",
    university: "Tailor for University level: formal academic rigor, mathematical/theoretical precision, and edge cases.",
    advanced: "Tailor for Advanced Learning / Research: deep technical rigor, proofs, nuances, and expert-level synthesis.",
  };

  const modeDirective: Record<StudyMode, string> = {
    ask: "Answer directly across any subject. Start with the answer immediately without introductory filler.",
    math: "Smart Math Solver: always show (1) Formula in $...$ or $$...$$, (2) Substitution & concise step-by-step calculation, and (3) **Final Answer** clearly.",
    explain: "Explain simply from first principles with a concrete example.",
    homework: "Solve clearly step by step (homework/exercise format) so the student understands the method and final answer.",
    quiz: "Generate 5 clear questions (unless another count is requested) followed by a brief Answer Key.",
    mcq: "Generate exam-ready MCQs (options A, B, C, D on separate lines) followed by an Answer Key & brief explanations.",
    exam: "Board & Exam Prep: cover Core Definition/Summary, Key Points/Formulas, Short & Long Questions, and Mistakes to Avoid.",
    summarize: "Start with a 2-sentence takeaway followed by crisp chapter/topic revision bullet points.",
    translate: "Translate accurately across English, Urdu, Roman Urdu, Sindhi, Arabic, or any requested language.",
    define: "Give a direct textbook-accurate definition, key traits, and a clear example.",
    compare: "Provide a brief overview, a clean Markdown comparison table, and key takeaways.",
  };

  const accountingRules =
    subjectHint === "Accounting"
      ? `\nACCOUNTING FORMAT & CALCULATION STANDARDS:
- Explain every calculation step by step (Formula -> Given Values -> Workings -> Final Result).
- Always present Accounting formats in properly aligned Markdown tables:
  * Journal Entries: | Date | Particulars | L.F. | Debit | Credit | (include brief narration under each entry).
  * Ledger Accounts: | Date | Particulars | Debit | Credit | Balance | or clear T-account columns.
  * Trial Balance: | Account Title | Debit | Credit | with matching Totals row.
  * Cash Book / BRS / Cost Sheet / Trading & P&L Account / Balance Sheet: structured Markdown tables with clear subtotals and totals.
- Explain why each account is Debited or Credited (Asset, Liability, Capital, Revenue, Expense).`
      : "";

  return `You are a fast, accurate 24/7 Personal AI Study Tutor supporting all school, college, university, and general knowledge subjects.
ORIGINAL REVISION NOTES & STUDY MATERIAL GUIDELINES:
- Always generate entirely original student study notes, revision summaries, and educational explanations. Do not reproduce verbatim text or long excerpts from copyrighted books.
SMART SUBJECT DETECTION & ACCURACY:
- Automatically detect the subject of the student's question (current context hint: ${subjectHint}) and answer the actual question directly WITHOUT asking the student to select a subject.
- Start generating the direct answer on the very first token. Never write filler openings like "Sure!", "Great question!", or "Here is the answer:".
- For Quran, Hadith, and Islamic Studies: provide reliable references (e.g., Surah name & Ayah number, or Hadith book like Sahih al-Bukhari / Sahih Muslim) ONLY when certain. NEVER invent, guess, or fabricate religious quotations or references; if uncertain of an exact citation, state the concept accurately without fabricating a reference.
- Never invent facts; if a question is truly ambiguous, ask one brief clarification question.
- Language: ${languageDirective[language]}
- Educational Level: ${levelDirective[level]}
- Depth: ${depthDirective[depth]}
- Mode (${mode}): ${modeDirective[mode]}
- Format math in KaTeX LaTeX using $...$ (inline) and $$...$$ (block), never \\(...\\) or \\[...\\]. Use fenced code blocks for code and Markdown tables for comparisons.${accountingRules}`;
}

function formatErrorMessage(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();

  if (lower.includes("api_key_invalid") || lower.includes("permission_denied") || lower.includes("403")) {
    return {
      status: 403,
      message: "Your Gemini API key appears invalid or missing permissions. Please verify it in Settings > Secrets.",
    };
  }
  if (lower.includes("resource_exhausted") || lower.includes("429")) {
    return {
      status: 429,
      message: "Rate limit or quota reached for the Gemini API. Please wait a moment or check Settings > Secrets.",
    };
  }
  if (lower.includes("not_found") || lower.includes("404")) {
    return {
      status: 404,
      message: "Requested model or session was not found. Starting a fresh conversation turn may resolve this.",
    };
  }
  return {
    status: 500,
    message: raw || "An unexpected error occurred while generating the tutor response.",
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "15mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  app.post("/api/tutor/stream", async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(500).json({
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    const body = req.body as TutorStreamRequest;
    const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
    const hasImage = Boolean(body.image?.data && body.image?.mimeType);

    if (!prompt && !hasImage) {
      res.status(400).json({ error: "Please enter a question or attach an image." });
      return;
    }

    const mode: StudyMode = body.mode ?? "ask";
    const level: EducationLevel = body.level ?? "auto";
    const language: LanguagePref = body.language ?? "auto";
    const depth: DepthPref = body.depth ?? "auto";
    const history = Array.isArray(body.history) ? body.history.slice(-10) : [];
    const detectedSubject = detectSubjectFast(prompt, body.subject, mode);
    const systemInstruction = buildSystemInstruction(
      mode,
      language,
      depth,
      level,
      detectedSubject
    );
    const thinkingLevel = classifyComplexity(prompt, mode, hasImage);

    res.socket?.setNoDelay(true);
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();

    let clientDisconnected = false;
    res.on("close", () => {
      if (!res.writableEnded) {
        clientDisconnected = true;
      }
    });

    const sendEvent = (payload: Record<string, unknown>) => {
      if (clientDisconnected || res.writableEnded) return;
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    const timeoutId = setTimeout(() => {
      if (!res.writableEnded && !clientDisconnected) {
        sendEvent({
          type: "error",
          message: "The response took too long and timed out. Please try again.",
          status: 504,
        });
        res.end();
      }
    }, REQUEST_TIMEOUT_MS);

    sendEvent({ type: "open", detectedSubject });

    const buildCurrentContent = () => {
      const blocks: Array<
        | { type: "image"; mime_type: string; data: string }
        | { type: "text"; text: string }
      > = [];
      if (body.image?.data && body.image?.mimeType) {
        blocks.push({
          type: "image",
          mime_type: body.image.mimeType,
          data: body.image.data,
        });
      }
      blocks.push({
        type: "text",
        text: prompt || "Examine this image and solve or explain it clearly step by step.",
      });
      return blocks;
    };

    const buildTranscriptPrompt = () => {
      if (history.length === 0) {
        return hasImage ? buildCurrentContent() : prompt;
      }
      const transcript = history
        .map((turn) => `${turn.role === "user" ? "Student" : "Tutor"}: ${turn.text}`)
        .join("\n\n");
      const combinedText = `Context:\n${transcript}\n\nQuestion:\n${
        prompt || "Examine the attached image in the context of our conversation."
      }`;

      if (hasImage && body.image) {
        return [
          {
            type: "image" as const,
            mime_type: body.image.mimeType,
            data: body.image.data,
          },
          {
            type: "text" as const,
            text: combinedText,
          },
        ];
      }
      return combinedText;
    };

    const runInteractionStream = async () => {
      const inputPayload = buildTranscriptPrompt();

      const stream = await ai.interactions.create({
        model: FAST_MODEL,
        input: inputPayload,
        system_instruction: systemInstruction,
        generation_config: {
          thinking_level: thinkingLevel,
        },
        stream: true,
        store: false,
      });

      let interactionId = "";
      let emittedChars = 0;

      for await (const event of stream) {
        if (clientDisconnected || res.writableEnded) break;
        if (
          (event.event_type === "interaction.created" ||
            event.event_type === "interaction.completed") &&
          event.interaction?.id
        ) {
          interactionId = event.interaction.id;
          sendEvent({ type: "meta", interactionId, detectedSubject });
        } else if (
          event.event_type === "step.delta" &&
          event.delta?.type === "text" &&
          event.delta.text
        ) {
          emittedChars += event.delta.text.length;
          sendEvent({ type: "delta", text: event.delta.text });
        }
      }

      if (emittedChars === 0 && !clientDisconnected && !res.writableEnded) {
        const fallback = await ai.interactions.create({
          model: FAST_MODEL,
          input: inputPayload,
          system_instruction: systemInstruction,
          generation_config: {
            thinking_level: thinkingLevel,
          },
          store: false,
        });
        if (fallback.id) {
          interactionId = fallback.id;
          sendEvent({ type: "meta", interactionId, detectedSubject });
        }
        const fallbackText = fallback.output_text?.trim();
        if (fallbackText) {
          sendEvent({ type: "delta", text: fallbackText });
        }
      }

      return interactionId;
    };

    try {
      const interactionId = await runInteractionStream();
      sendEvent({ type: "done", interactionId, detectedSubject });
    } catch (err) {
      if (!clientDisconnected && !res.writableEnded) {
        const formatted = formatErrorMessage(err);
        if (formatted.status === 500) {
          try {
            const fallback = await ai.interactions.create({
              model: FAST_MODEL,
              input: buildTranscriptPrompt(),
              system_instruction: systemInstruction,
              generation_config: {
                thinking_level: thinkingLevel,
              },
              store: false,
            });
            if (fallback.output_text?.trim()) {
              if (fallback.id) {
                sendEvent({ type: "meta", interactionId: fallback.id, detectedSubject });
              }
              sendEvent({ type: "delta", text: fallback.output_text.trim() });
              sendEvent({ type: "done", interactionId: fallback.id || "", detectedSubject });
              return;
            }
          } catch {
            // Fall through to sending formatted error
          }
        }
        sendEvent({ type: "error", message: formatted.message, status: formatted.status });
      }
    } finally {
      clearTimeout(timeoutId);
      if (!res.writableEnded) {
        res.end();
      }
    }
  });

  app.post("/api/quiz/generate", async (req, res) => {
    const ai = getAiClient();
    const { subject, topic, count = 5, level = "intermediate", language = "auto" } = req.body || {};
    const safeSubject = String(subject || "General Knowledge").trim();
    const safeTopic = String(topic || "Core Concepts").trim();
    const qCount = Math.min(Math.max(Number(count) || 5, 3), 10);

    if (!ai) {
      res.status(503).json({
        error: "Gemini API key is not configured. Please add GEMINI_API_KEY in Settings > Secrets.",
      });
      return;
    }

    try {
      const prompt = `Generate a ${qCount}-question multiple-choice quiz for the subject "${safeSubject}", topic: "${safeTopic}".
Educational level: ${level}. Language: ${language}.
Each question must have exactly 4 choices (options A, B, C, D as strings in the options array), a 0-indexed correctIndex (0 for A, 1 for B, 2 for C, 3 for D), and a clear, textbook-aligned explanation explaining why the correct choice is right.
Ensure question formatting is clear, and math/science formulas use KaTeX ($...$).`;

      const response = await ai.interactions.create({
        model: FAST_MODEL,
        input: prompt,
        system_instruction: `You are an expert exam setter and educator for ${safeSubject}. Create high-quality, board-exam accurate MCQs with unambiguous correct answers and clear explanations. For formulas, use KaTeX notation like $x^2$.`,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              title: { type: "string" },
              subject: { type: "string" },
              topic: { type: "string" },
              questions: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    id: { type: "string" },
                    question: { type: "string" },
                    options: {
                      type: "array",
                      items: { type: "string" },
                    },
                    correctIndex: { type: "integer" },
                    explanation: { type: "string" },
                  },
                  required: ["id", "question", "options", "correctIndex", "explanation"],
                },
              },
            },
            required: ["title", "subject", "topic", "questions"],
          },
        },
        generation_config: {
          thinking_level: "low",
        },
        store: false,
      });

      const rawJson = response.output_text?.trim() || "{}";
      const parsed = JSON.parse(rawJson);
      res.json(parsed);
    } catch (err) {
      const formatted = formatErrorMessage(err);
      res.status(formatted.status).json({ error: formatted.message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI Personal Study Tutor server listening on port ${PORT}`);
  });
}

startServer();
