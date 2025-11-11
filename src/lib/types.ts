export type Question = {
  id: string;
  text: string;
  options: string[];
  correctAnswer: string;
  timer: number;
};

export type Trivia = {
  id: string;
  name: string;
  questions: Question[];
};

export type User = {
    username: string;
    password?: string;
    role: 'user' | 'admin';
    score: number;
    lastLogin: string | null;
};

export type Player = {
    username: string;
    score: number;
};
