export type StudyMode =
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

export type SubjectToolId =
  | "ask_question"
  | "explain_topic"
  | "definitions"
  | "short_questions"
  | "long_questions"
  | "mcqs"
  | "important_questions"
  | "difference_between"
  | "notes_generator"
  | "chapter_summaries"
  | "test_preparation"
  | "practice_quiz"
  | "examples_exercises";

export type EducationLevel =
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

export type LanguagePref = "auto" | "english" | "urdu" | "roman_urdu" | "sindhi";
export type DepthPref = "auto" | "short" | "detailed";

export type SubjectCategoryId =
  | "science"
  | "languages"
  | "pakistan_islamic"
  | "computer_tech"
  | "social_other";

export interface SubjectItem {
  id: string;
  name: string;
  category: SubjectCategoryId;
  defaultMode: StudyMode;
  sampleTopic: string;
  isReligious?: boolean;
}

export interface SubjectCategory {
  id: SubjectCategoryId;
  label: string;
  description: string;
}

export interface SubjectToolConfig {
  id: SubjectToolId;
  label: string;
  mappedMode: StudyMode;
  buildPrompt: (subjectName: string, topic: string) => string;
}

export interface ImageAttachment {
  mimeType: string;
  data: string;
  previewUrl: string;
  name: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
  mode?: StudyMode;
  subjectName?: string;
  level?: EducationLevel;
  imagePreviewUrl?: string;
  interactionId?: string;
  error?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  mode: StudyMode;
  subjectName?: string;
  level?: EducationLevel;
  messages: ChatMessage[];
  updatedAt: number;
}

export interface StudyToolConfig {
  id: StudyMode;
  label: string;
  shortDesc: string;
  placeholder: string;
  samplePrompt: string;
}

export interface StudyNote {
  id: string;
  title: string;
  subject: string;
  chapter: string;
  gradeLevel: string;
  content: string;
  summary?: string;
  definitions?: string[];
  keyPoints?: string[];
  formulas?: string[];
  shortQuestions?: { q: string; a: string }[];
  longQuestions?: { q: string; a: string }[];
  imagePreviewUrl?: string;
  isFavorite: boolean;
  isPinned: boolean;
  isDownloaded?: boolean;
  createdAt: number;
  updatedAt: number;
}

