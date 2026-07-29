export interface UserProfile {
  id: number;
  username: string;
  email: string;
  display_name?: string | null;
  total_xp: number;
  current_streak: number;
  highest_streak: number;
}

export interface UpdateProfileDTO {
  display_name: string;
}

export interface Choice {
  id: number;
  text: string;
  is_correct: boolean;
}

export interface Question {
  id: number;
  text: string;
  choices: Choice[];
}

export interface Quiz {
  id: number;
  snippet: number;
  questions: Question[];
  created_at: string;
}

export interface CodeSnippet {
  id: number;
  user: number;
  language: string;
  code_content: string;
  ai_explanation?: string | null;
  quiz?: Quiz | null;
  created_at: string;
}

export interface CreateSnippetDTO {
  language: string;
  code_content: string;
}

export interface QuizAttempt {
  id: number;
  user: number;
  quiz: number;
  score: number;
  earned_xp: number;
  completed_at: string;
}

export interface SubmitQuizAttemptDTO {
  quiz: number;
  score: number;
  earned_xp?: number;
}

export interface AuthTokenResponse {
  token: string;
}
