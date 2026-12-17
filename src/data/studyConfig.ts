import {
  EducationLevel,
  StudyMode,
  StudyToolConfig,
  SubjectCategory,
  SubjectItem,
  SubjectToolConfig,
} from "../types/tutor";

export const STUDY_TOOLS: StudyToolConfig[] = [
  {
    id: "ask",
    label: "Ask Anything",
    shortDesc: "Direct answers & clear explanations for any subject",
    placeholder: "Ask any question in English, اردو, Roman Urdu, or سنڌي...",
    samplePrompt: "Why does ice float on water even though solids are usually denser than liquids?",
  },
  {
    id: "math",
    label: "Math Solver",
    shortDesc: "Formula, substitution, step-by-step solving & final answer",
    placeholder: "Enter a math equation, word problem, or attach a photo...",
    samplePrompt: "Solve step by step: What is 25% of 800, and if a jacket costs 800 with 25% discount, what is the sale price?",
  },
  {
    id: "explain",
    label: "Explain This",
    shortDesc: "Complex topics broken down in simple, everyday words",
    placeholder: "Paste a concept or topic you want explained simply...",
    samplePrompt: "Explain Newton's Third Law of Motion in simple words with 2 everyday examples.",
  },
  {
    id: "homework",
    label: "Homework Helper",
    shortDesc: "Guided problem-solving for school and college tasks",
    placeholder: "Type your homework question or upload a photo of the page...",
    samplePrompt: "Help me solve this quadratic equation step by step: 2x^2 - 7x + 3 = 0",
  },
  {
    id: "quiz",
    label: "Quiz Generator",
    shortDesc: "Custom practice quizzes with answers and explanations",
    placeholder: "Enter a topic or chapter to generate a practice quiz...",
    samplePrompt: "Create a 5-question mixed quiz on Human Digestive System with an answer key.",
  },
  {
    id: "mcq",
    label: "MCQ Practice",
    shortDesc: "Multiple-choice questions for fast test preparation",
    placeholder: "Enter a subject or topic for MCQ practice...",
    samplePrompt: "Generate 5 exam-level MCQs on Python lists and dictionaries with solutions.",
  },
  {
    id: "exam",
    label: "Exam Preparation",
    shortDesc: "Key formulas, short/long questions & common mistakes",
    placeholder: "Enter your exam topic or syllabus chapter...",
    samplePrompt: "Prepare me for an exam on Photosynthesis: key equation, stages, and likely exam questions.",
  },
  {
    id: "summarize",
    label: "Summarizer",
    shortDesc: "Turn long notes or passages into clear key takeaways",
    placeholder: "Paste a paragraph, article, or notes to summarize...",
    samplePrompt: "Summarize the main causes and outcomes of the Industrial Revolution in 5 clear bullet points.",
  },
  {
    id: "translate",
    label: "Translator",
    shortDesc: "Translate smoothly between English, Urdu, Roman Urdu, Sindhi & more",
    placeholder: "Enter text and target language (e.g. English to Urdu / Sindhi)...",
    samplePrompt: "Translate into natural Urdu, Roman Urdu, and Sindhi: 'Education is the key to a brighter future.'",
  },
  {
    id: "define",
    label: "Definition Finder",
    shortDesc: "Clear definitions, key traits, and real-world examples",
    placeholder: "Enter any word, term, or scientific concept to define...",
    samplePrompt: "Define Osmosis clearly with a biological example.",
  },
  {
    id: "compare",
    label: "Difference Between",
    shortDesc: "Side-by-side comparison tables for two or more concepts",
    placeholder: "Enter two topics to compare (e.g. Mitosis vs Meiosis)...",
    samplePrompt: "What is the difference between RAM and ROM? Show a comparison table.",
  },
];

export const EDUCATION_LEVELS: { id: EducationLevel; label: string }[] = [
  { id: "auto", label: "Level: General / Auto" },
  { id: "primary", label: "Primary School" },
  { id: "middle", label: "Middle School" },
  { id: "matric", label: "Matric" },
  { id: "intermediate", label: "Intermediate" },
  { id: "o_levels", label: "O Levels" },
  { id: "a_levels", label: "A Levels" },
  { id: "college", label: "College" },
  { id: "university", label: "University" },
  { id: "advanced", label: "Advanced Learning" },
];

export const SUBJECT_CATEGORIES: SubjectCategory[] = [
  {
    id: "science",
    label: "Science & Math",
    description: "Physics, Chemistry, Biology, Mathematics, Statistics & Astronomy",
  },
  {
    id: "languages",
    label: "Languages",
    description: "English, Urdu, Sindhi, Arabic, Grammar, Writing & Translation",
  },
  {
    id: "pakistan_islamic",
    label: "Pakistan & Islamic Studies",
    description: "Islamiat, Quran & Hadith Studies, Pakistan Studies, Civics & Ethics",
  },
  {
    id: "computer_tech",
    label: "Computer & Tech",
    description: "MS Office, Web & Coding, AI, Networking & Cybersecurity",
  },
  {
    id: "social_other",
    label: "Social Science & Others",
    description: "Accounting, Economics, Business, History, Geography & GK",
  },
];

export const ALL_SUBJECTS: SubjectItem[] = [
  // 1. Science Subjects (10)
  { id: "physics", name: "Physics", category: "science", defaultMode: "explain", sampleTopic: "Newton's Second Law of Motion" },
  { id: "chemistry", name: "Chemistry", category: "science", defaultMode: "explain", sampleTopic: "Acids, Bases, and pH Scale" },
  { id: "biology", name: "Biology", category: "science", defaultMode: "explain", sampleTopic: "Photosynthesis & Cellular Respiration" },
  { id: "general_science", name: "General Science", category: "science", defaultMode: "ask", sampleTopic: "States of Matter and Energy Forms" },
  { id: "environmental_science", name: "Environmental Science", category: "science", defaultMode: "explain", sampleTopic: "Greenhouse Effect and Climate Change" },
  { id: "computer_science", name: "Computer Science", category: "science", defaultMode: "ask", sampleTopic: "Data Structures & Algorithms Basics" },
  { id: "mathematics", name: "Mathematics", category: "science", defaultMode: "math", sampleTopic: "Quadratic Equations and Percentages" },
  { id: "advanced_mathematics", name: "Advanced Mathematics", category: "science", defaultMode: "math", sampleTopic: "Derivatives, Integrals, and Matrices" },
  { id: "statistics", name: "Statistics", category: "science", defaultMode: "math", sampleTopic: "Mean, Median, Mode, and Standard Deviation" },
  { id: "astronomy", name: "Astronomy", category: "science", defaultMode: "explain", sampleTopic: "Solar System, Black Holes, and Light Years" },

  // 2. Languages (13)
  { id: "english", name: "English", category: "languages", defaultMode: "ask", sampleTopic: "Active and Passive Voice" },
  { id: "urdu", name: "Urdu", category: "languages", defaultMode: "ask", sampleTopic: "Ism, Fail, aur Harf ki aqsam" },
  { id: "sindhi", name: "Sindhi", category: "languages", defaultMode: "ask", sampleTopic: "Sindhi alphabet, basic sentences, and prose" },
  { id: "arabic", name: "Arabic", category: "languages", defaultMode: "translate", sampleTopic: "Arabic everyday vocabulary and noun gender" },
  { id: "english_grammar", name: "English Grammar", category: "languages", defaultMode: "explain", sampleTopic: "All 12 Tenses with Examples" },
  { id: "urdu_grammar", name: "Urdu Grammar", category: "languages", defaultMode: "explain", sampleTopic: "Fa'il, Maf'ool, and Fail ki tareef" },
  { id: "sindhi_grammar", name: "Sindhi Grammar", category: "languages", defaultMode: "explain", sampleTopic: "Sindhi Ism, Zameer, and Sifat (اسم، ضمير، صفت)" },
  { id: "translation", name: "Translation", category: "languages", defaultMode: "translate", sampleTopic: "English to Urdu, Roman Urdu, and Sindhi translation" },
  { id: "vocabulary", name: "Vocabulary", category: "languages", defaultMode: "define", sampleTopic: "Academic synonyms, antonyms, and word usage" },
  { id: "essay_writing", name: "Essay Writing", category: "languages", defaultMode: "ask", sampleTopic: "Importance of Science and Technology" },
  { id: "letter_writing", name: "Letter Writing", category: "languages", defaultMode: "ask", sampleTopic: "Formal letter format and sample application" },
  { id: "comprehension", name: "Comprehension", category: "languages", defaultMode: "summarize", sampleTopic: "How to solve unseen comprehension passages" },
  { id: "creative_writing", name: "Creative Writing", category: "languages", defaultMode: "ask", sampleTopic: "Story structure, imagery, and dialogue" },

  // 3. Pakistan & Islamic Studies (10)
  { id: "islamiat", name: "Islamiat", category: "pakistan_islamic", defaultMode: "exam", sampleTopic: "Five Pillars of Islam (Arkan-e-Islam)", isReligious: true },
  { id: "quran_studies", name: "Quran Studies", category: "pakistan_islamic", defaultMode: "explain", sampleTopic: "Themes of Surah Al-Fatiha and Makki vs Madani Surahs", isReligious: true },
  { id: "hadith_studies", name: "Hadith Studies", category: "pakistan_islamic", defaultMode: "explain", sampleTopic: "Importance of Niyyah (Intentions) in Hadith", isReligious: true },
  { id: "islamic_history", name: "Islamic History", category: "pakistan_islamic", defaultMode: "exam", sampleTopic: "Period of Khulafa-e-Rashideen" },
  { id: "pakistan_studies", name: "Pakistan Studies (P.St)", category: "pakistan_islamic", defaultMode: "exam", sampleTopic: "Ideology of Pakistan and Two-Nation Theory" },
  { id: "pakistan_history", name: "Pakistan History", category: "pakistan_islamic", defaultMode: "exam", sampleTopic: "Lahore Resolution 1940 and Independence 1947" },
  { id: "pakistan_geography", name: "Pakistan Geography", category: "pakistan_islamic", defaultMode: "explain", sampleTopic: "Indus River System and Mountain Ranges of Pakistan" },
  { id: "civics", name: "Civics", category: "pakistan_islamic", defaultMode: "define", sampleTopic: "Rights and Duties of Citizens and Constitution" },
  { id: "social_studies", name: "Social Studies", category: "pakistan_islamic", defaultMode: "ask", sampleTopic: "Community, Culture, and Local Government" },
  { id: "ethics", name: "Ethics", category: "pakistan_islamic", defaultMode: "explain", sampleTopic: "Moral Values, Honesty, and Civic Responsibility" },

  // 4. Computer & Technology (13)
  { id: "computer_fundamentals", name: "Computer Fundamentals", category: "computer_tech", defaultMode: "define", sampleTopic: "CPU, RAM, ROM, Input and Output Devices" },
  { id: "ms_word", name: "MS Word", category: "computer_tech", defaultMode: "ask", sampleTopic: "Mail Merge, Styles, and Page Formatting" },
  { id: "ms_excel", name: "MS Excel", category: "computer_tech", defaultMode: "ask", sampleTopic: "SUM, IF, VLOOKUP, and Pivot Tables" },
  { id: "ms_powerpoint", name: "MS PowerPoint", category: "computer_tech", defaultMode: "ask", sampleTopic: "Slide Master, Transitions, and Presentation Design" },
  { id: "html", name: "HTML", category: "computer_tech", defaultMode: "ask", sampleTopic: "Semantic HTML5 Tags, Forms, and Tables" },
  { id: "css", name: "CSS", category: "computer_tech", defaultMode: "ask", sampleTopic: "Flexbox, Grid, and Responsive Media Queries" },
  { id: "javascript", name: "JavaScript", category: "computer_tech", defaultMode: "ask", sampleTopic: "Functions, Arrays, Async/Await, and DOM" },
  { id: "python", name: "Python", category: "computer_tech", defaultMode: "ask", sampleTopic: "Loops, Functions, Lists, and Dictionaries" },
  { id: "programming", name: "Programming", category: "computer_tech", defaultMode: "explain", sampleTopic: "Object-Oriented Programming (OOP) Principles" },
  { id: "artificial_intelligence", name: "Artificial Intelligence", category: "computer_tech", defaultMode: "explain", sampleTopic: "Machine Learning vs Deep Learning" },
  { id: "information_technology", name: "Information Technology", category: "computer_tech", defaultMode: "compare", sampleTopic: "Database Management Systems and Cloud Computing" },
  { id: "internet_networking", name: "Internet and Networking", category: "computer_tech", defaultMode: "explain", sampleTopic: "OSI Model, TCP/IP, DNS, and HTTP" },
  { id: "cybersecurity", name: "Cybersecurity", category: "computer_tech", defaultMode: "explain", sampleTopic: "Encryption, Phishing, Firewalls, and 2FA" },

  // 5. Social Science & Other Subjects (13)
  { id: "accounting", name: "Accounting", category: "social_other", defaultMode: "math", sampleTopic: "Journal Entries, Trial Balance, Depreciation & Final Accounts" },
  { id: "history", name: "History", category: "social_other", defaultMode: "exam", sampleTopic: "Industrial Revolution and World Wars Overview" },
  { id: "geography", name: "Geography", category: "social_other", defaultMode: "explain", sampleTopic: "Plate Tectonics, Weather vs Climate" },
  { id: "economics", name: "Economics", category: "social_other", defaultMode: "explain", sampleTopic: "Law of Demand and Supply with Equilibrium" },
  { id: "business_studies", name: "Business Studies", category: "social_other", defaultMode: "compare", sampleTopic: "Sole Proprietorship vs Partnership vs Corporation" },
  { id: "commerce", name: "Commerce", category: "social_other", defaultMode: "define", sampleTopic: "Trade, Banking, Insurance, and E-Commerce" },
  { id: "sociology", name: "Sociology", category: "social_other", defaultMode: "define", sampleTopic: "Socialization, Culture, and Social Institutions" },
  { id: "psychology", name: "Psychology", category: "social_other", defaultMode: "explain", sampleTopic: "Classical vs Operant Conditioning and Memory" },
  { id: "political_science", name: "Political Science", category: "social_other", defaultMode: "compare", sampleTopic: "Parliamentary vs Presidential System of Government" },
  { id: "general_knowledge", name: "General Knowledge", category: "social_other", defaultMode: "quiz", sampleTopic: "World Capitals, Oceans, and Major Inventions" },
  { id: "current_affairs", name: "Current Affairs", category: "social_other", defaultMode: "summarize", sampleTopic: "Global Organizations (UN, OIC, IMF) and Key Roles" },
  { id: "environmental_studies", name: "Environmental Studies", category: "social_other", defaultMode: "explain", sampleTopic: "Biodiversity Conservation and Renewable Energy" },
  { id: "education", name: "Education", category: "social_other", defaultMode: "explain", sampleTopic: "Bloom's Taxonomy and Effective Study Methods" },
];

export const SUBJECT_TOOLS: SubjectToolConfig[] = [
  {
    id: "ask_question",
    label: "Ask a Question",
    mappedMode: "ask",
    buildPrompt: (subject, topic) => `In ${subject}, answer clearly: ${topic}`,
  },
  {
    id: "explain_topic",
    label: "Explain a Topic",
    mappedMode: "explain",
    buildPrompt: (subject, topic) =>
      `Explain the ${subject} topic "${topic}" clearly from basic principles with examples.`,
  },
  {
    id: "definitions",
    label: "Definitions",
    mappedMode: "define",
    buildPrompt: (subject, topic) =>
      `Give textbook-accurate definitions and key examples in ${subject} for: ${topic}`,
  },
  {
    id: "short_questions",
    label: "Short Questions",
    mappedMode: "exam",
    buildPrompt: (subject, topic) =>
      `Provide 6 important board-exam style Short Questions with crisp 2-3 sentence answers in ${subject} on: ${topic}`,
  },
  {
    id: "long_questions",
    label: "Long Questions",
    mappedMode: "exam",
    buildPrompt: (subject, topic) =>
      `Provide detailed Long Questions with well-structured headings and exam-ready answers in ${subject} on: ${topic}`,
  },
  {
    id: "mcqs",
    label: "MCQs",
    mappedMode: "mcq",
    buildPrompt: (subject, topic) =>
      `Generate 6 exam-level MCQs (with options A, B, C, D and Answer Key with brief explanations) in ${subject} on: ${topic}`,
  },
  {
    id: "important_questions",
    label: "Important Questions",
    mappedMode: "exam",
    buildPrompt: (subject, topic) =>
      `List the most important expected exam questions (short, long, and conceptual) with key answer points in ${subject} for: ${topic}`,
  },
  {
    id: "difference_between",
    label: "Difference Between",
    mappedMode: "compare",
    buildPrompt: (subject, topic) =>
      `Compare and show the Difference Between key concepts in ${subject} related to: ${topic}`,
  },
  {
    id: "notes_generator",
    label: "Notes Generator",
    mappedMode: "exam",
    buildPrompt: (subject, topic) =>
      `Create clean, high-yield revision notes with bullet points, key terms, and formulas in ${subject} on: ${topic}`,
  },
  {
    id: "chapter_summaries",
    label: "Chapter Summaries",
    mappedMode: "summarize",
    buildPrompt: (subject, topic) =>
      `Write a structured chapter summary covering main concepts, definitions, and takeaways in ${subject} for: ${topic}`,
  },
  {
    id: "test_preparation",
    label: "Test Preparation",
    mappedMode: "exam",
    buildPrompt: (subject, topic) =>
      `Prepare a complete test prep pack (key summary, formulas/facts, likely questions, and common mistakes) in ${subject} on: ${topic}`,
  },
  {
    id: "practice_quiz",
    label: "Practice Quiz",
    mappedMode: "quiz",
    buildPrompt: (subject, topic) =>
      `Create an interactive 5-question practice quiz (mix of MCQs and short questions) with an Answer Key at the end in ${subject} on: ${topic}`,
  },
  {
    id: "examples_exercises",
    label: "Examples & Exercises",
    mappedMode: "homework",
    buildPrompt: (subject, topic) =>
      `Provide worked examples and solved textbook-style exercises step by step in ${subject} on: ${topic}`,
  },
];

export interface AccountingTopic {
  id: string;
  number: number;
  title: string;
  sampleProblem: string;
}

export interface AccountingFeatureTool {
  id: string;
  label: string;
  mappedMode: StudyMode;
  buildPrompt: (topicTitle: string, customInput: string) => string;
}

export const ACCOUNTING_TOPICS: AccountingTopic[] = [
  { id: "intro", number: 1, title: "Introduction to Accounting", sampleProblem: "Meaning, objectives, users, and branches of accounting" },
  { id: "principles", number: 2, title: "Accounting Principles and Concepts", sampleProblem: "Going Concern, Accrual, Matching, Consistency, and Prudence concepts" },
  { id: "equation", number: 3, title: "Accounting Equation", sampleProblem: "Show the effect of starting business with cash $50,000, buying goods on credit $12,000, and paying rent $2,000 on Assets = Liabilities + Capital" },
  { id: "assets_liabilities_capital", number: 4, title: "Assets, Liabilities and Capital", sampleProblem: "Classification of Current Assets, Fixed Assets, Current Liabilities, Long-term Liabilities, and Owner's Equity" },
  { id: "debit_credit", number: 5, title: "Debit and Credit Rules", sampleProblem: "Golden rules of accounting (Personal, Real, Nominal) and Modern approach (DEAD CLIC) with examples" },
  { id: "journal_entries", number: 6, title: "Journal Entries", sampleProblem: "Pass journal entries: (1) Started business with cash $40,000 (2) Purchased machinery for $15,000 (3) Sold goods on credit to Ali for $8,000" },
  { id: "general_ledger", number: 7, title: "General Ledger", sampleProblem: "Posting journal entries into Ledger T-accounts and balancing Cash, Capital, and Sales accounts" },
  { id: "trial_balance", number: 8, title: "Trial Balance", sampleProblem: "Prepare a Trial Balance from Cash $25,000, Capital $30,000, Purchases $18,000, Sales $22,000, Rent $4,000, Creditors $5,000" },
  { id: "cash_book", number: 9, title: "Cash Book", sampleProblem: "Prepare a Two-Column / Three-Column Cash Book with Cash, Bank, Discount, and Contra Entries" },
  { id: "brs", number: 10, title: "Bank Reconciliation Statement", sampleProblem: "Prepare a BRS when Cash Book shows $18,500, unpresented cheques $3,200, uncredited deposits $2,400, and bank charges $150" },
  { id: "subsidiary_books", number: 11, title: "Subsidiary Books", sampleProblem: "Purchases Book, Sales Book, Purchases Return, Sales Return, and Bills Receivable/Payable Books" },
  { id: "depreciation", number: 12, title: "Depreciation", sampleProblem: "Calculate 3 years depreciation on a machine costing $60,000, scrap value $6,000, useful life 5 years using Straight Line and Reducing Balance methods" },
  { id: "adjusting_entries", number: 13, title: "Adjusting Entries", sampleProblem: "Pass adjusting entries for Accrued Salary $1,200, Prepaid Insurance $800, Unearned Revenue $1,500, and Bad Debts Provision" },
  { id: "final_accounts", number: 14, title: "Final Accounts", sampleProblem: "Complete Final Accounts preparation from Trial Balance with Closing Stock and Outstanding Expenses adjustments" },
  { id: "trading_account", number: 15, title: "Trading Account", sampleProblem: "Prepare Trading Account: Opening Stock $10,000, Purchases $45,000, Carriage Inward $2,000, Sales $72,000, Closing Stock $12,000" },
  { id: "profit_loss", number: 16, title: "Profit and Loss Account", sampleProblem: "Prepare Profit & Loss Account from Gross Profit $27,000, Salaries $8,000, Rent $3,500, Depreciation $2,000, Commission Received $1,500" },
  { id: "balance_sheet", number: 17, title: "Balance Sheet", sampleProblem: "Prepare a classified Balance Sheet showing Assets, Liabilities, Capital, Net Profit, and Drawings" },
  { id: "financial_statements", number: 18, title: "Financial Statements", sampleProblem: "Income Statement, Statement of Financial Position, Statement of Changes in Equity, and Cash Flow Statement" },
  { id: "partnership", number: 19, title: "Partnership Accounting", sampleProblem: "Profit & Loss Appropriation Account, Interest on Capital, Partner Admission, Goodwill, and Retirement" },
  { id: "company_accounts", number: 20, title: "Company Accounts", sampleProblem: "Issue of Shares at par, premium, and discount, Forfeiture of Shares, and Debentures" },
  { id: "cost_accounting", number: 21, title: "Cost Accounting", sampleProblem: "Prepare a Cost Sheet showing Prime Cost, Factory Cost, Cost of Production, and Cost of Goods Sold; FIFO & LIFO inventory" },
  { id: "management_accounting", number: 22, title: "Management Accounting", sampleProblem: "Break-Even Point, Contribution Margin, CVP Analysis, and Marginal vs Absorption Costing" },
  { id: "financial_accounting", number: 23, title: "Financial Accounting", sampleProblem: "Accounting cycle, IFRS/GAAP framework, Revenue Recognition, and Inventory Valuation" },
  { id: "taxation_basics", number: 24, title: "Taxation Basics", sampleProblem: "Direct vs Indirect Taxes, Income Tax computation basics, Sales Tax / GST / VAT input-output tax" },
  { id: "auditing_basics", number: 25, title: "Auditing Basics", sampleProblem: "Objectives of Auditing, Internal Control, Vouching, Verification, and Audit Report types" },
  { id: "accounting_ratios", number: 26, title: "Accounting Ratios", sampleProblem: "Calculate Current Ratio, Quick Ratio, Gross Profit Ratio, Net Profit Ratio, and Debt-Equity Ratio with interpretation" },
  { id: "budgeting_analysis", number: 27, title: "Budgeting and Financial Analysis", sampleProblem: "Prepare a Cash Budget, Flexible Budget, Variance Analysis, and Horizontal/Vertical Financial Analysis" },
];

export const ACCOUNTING_LEARNING_FEATURES: AccountingFeatureTool[] = [
  {
    id: "numerical_solutions",
    label: "Step-by-Step Numericals",
    mappedMode: "math",
    buildPrompt: (topic, custom) =>
      `Solve this ${topic} numerical step by step in Accounting, showing formulas, workings, and proper formatted accounting tables: ${custom}`,
  },
  {
    id: "journal_practice",
    label: "Journal Entry Practice",
    mappedMode: "homework",
    buildPrompt: (topic, custom) =>
      `Provide Journal Entry practice for ${topic} (${custom}). Show a proper Markdown Journal table (Date | Particulars | L.F. | Debit | Credit) with narrations and debit/credit reasoning.`,
  },
  {
    id: "debit_credit_exp",
    label: "Debit & Credit Rules",
    mappedMode: "explain",
    buildPrompt: (topic, custom) =>
      `Explain the Debit and Credit rules applied to ${topic} (${custom}), including account classification (Asset, Liability, Capital, Revenue, Expense) and clear worked examples.`,
  },
  {
    id: "definitions",
    label: "Accounting Definitions",
    mappedMode: "define",
    buildPrompt: (topic, custom) =>
      `Give crisp, exam-accurate Accounting definitions, key features, and practical examples for ${topic}: ${custom}`,
  },
  {
    id: "short_long_questions",
    label: "Short & Long Questions",
    mappedMode: "exam",
    buildPrompt: (topic, custom) =>
      `Provide 5 Short Questions (2-3 line answers) and 2 Detailed Long Questions with structured headings for ${topic}: ${custom}`,
  },
  {
    id: "mcqs_answers",
    label: "MCQs with Answers",
    mappedMode: "mcq",
    buildPrompt: (topic, custom) =>
      `Generate 6 Accounting MCQs on ${topic} (${custom}) with options A, B, C, D and an Answer Key with calculation/rule explanations.`,
  },
  {
    id: "difference_between",
    label: "Difference Between",
    mappedMode: "compare",
    buildPrompt: (topic, custom) =>
      `Create a clear Markdown Comparison Table showing key differences in ${topic}: ${custom}`,
  },
  {
    id: "practical_examples",
    label: "Practical Examples",
    mappedMode: "explain",
    buildPrompt: (topic, custom) =>
      `Give real-world practical business examples with numbers and formatted accounting tables for ${topic}: ${custom}`,
  },
  {
    id: "solved_exercises",
    label: "Solved Exercises",
    mappedMode: "homework",
    buildPrompt: (topic, custom) =>
      `Provide complete solved textbook-style exercises step by step with properly aligned accounting tables for ${topic}: ${custom}`,
  },
  {
    id: "chapter_notes",
    label: "Chapter-Wise Notes",
    mappedMode: "summarize",
    buildPrompt: (topic, custom) =>
      `Generate structured chapter-wise revision notes covering definitions, rules, formulas, and standard table formats for ${topic}: ${custom}`,
  },
  {
    id: "important_exam_questions",
    label: "Important Exam Questions",
    mappedMode: "exam",
    buildPrompt: (topic, custom) =>
      `List the most important board & university exam questions (theory + numericals) and common mistakes to avoid in ${topic}: ${custom}`,
  },
  {
    id: "practice_tests",
    label: "Practice Tests & Quizzes",
    mappedMode: "quiz",
    buildPrompt: (topic, custom) =>
      `Create a mixed Accounting Practice Test (MCQs, short questions, and 1 numerical problem) with full step-by-step Answer Key for ${topic}: ${custom}`,
  },
  {
    id: "financial_statements_prep",
    label: "Financial Statements Prep",
    mappedMode: "homework",
    buildPrompt: (topic, custom) =>
      `Prepare proper formatted Accounting statements/tables step by step (Trading Account, P&L Account, Balance Sheet, Trial Balance, or BRS as applicable) for ${topic}: ${custom}`,
  },
];

export const DEBIT_CREDIT_RULES_TABLE = [
  { type: "Asset", examples: "Cash, Bank, Debtors, Inventory, Machinery", increase: "Debit (Dr)", decrease: "Credit (Cr)", normal: "Debit" },
  { type: "Expense / Loss", examples: "Rent, Salaries, Purchases, Depreciation", increase: "Debit (Dr)", decrease: "Credit (Cr)", normal: "Debit" },
  { type: "Liability", examples: "Creditors, Bank Loan, Bills Payable", increase: "Credit (Cr)", decrease: "Debit (Dr)", normal: "Credit" },
  { type: "Capital / Equity", examples: "Owner's Capital, Reserves, Retained Earnings", increase: "Credit (Cr)", decrease: "Debit (Dr)", normal: "Credit" },
  { type: "Revenue / Gain", examples: "Sales, Commission Received, Interest Income", increase: "Credit (Cr)", decrease: "Debit (Dr)", normal: "Credit" },
];

export const FOLLOW_UP_ACTIONS = [
  { label: "Explain simpler", prompt: "Please explain that again in even simpler everyday words with an easy analogy." },
  { label: "Give an example", prompt: "Can you give me 2 clear worked examples of this?" },
  { label: "Quiz me on this", prompt: "Give me 3 quick practice MCQs based on what we just discussed, with answers at the end." },
  { label: "Urdu / Roman Urdu", prompt: "Isay asaan Roman Urdu aur Urdu mein bhi samjha dein." },
];
