export interface Question {
  id: number | string;
  question: string;
  options: string[];
  correctIndex: number;
  subject?: string;
  explanation?: string;
  questionText?: string;
  subjectName?: string;
  correctOptionIndex?: number;
  questionImage?: string | null;
  optionImages?: (string | null)[] | null;
  explanationImage?: string | null;
}

export const LIVE_QUIZ_ALLOWED_SUBJECTS = [
  "General Science",
  "Technology"
];

// All questions are fetched dynamically from Supabase database.
export const QUIZ_QUESTIONS: Question[] = [];
