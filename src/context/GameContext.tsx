
"use client";

import { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction, useCallback, useEffect } from 'react';
import type { User, Question, Player, Trivia } from '@/lib/types';

const initialUsers: User[] = [
  { username: 'juan', password: '123', role: 'user' },
  { username: 'maria', password: '123', role: 'user' },
  { username: 'pedro', password: '123', role: 'user' },
  { username: 'admin', password: 'admin', role: 'admin' },
];

const initialTrivias: Trivia[] = [
  {
    id: "1",
    name: "Trivia General Corporativa",
    questions: [
      {
        id: "1-1",
        text: "¿Cuál es el valor principal de EDSA?",
        options: ["Innovación", "Integridad", "Colaboración", "Todas las anteriores"],
        correctAnswer: "Todas las anteriores",
        timer: 30,
      },
      {
        id: "1-2",
        text: "¿En qué año se fundó la empresa?",
        options: ["2005", "2010", "2015", "2020"],
        correctAnswer: "2010",
        timer: 20,
      },
    ]
  }
];

const TRIVIAS_STORAGE_KEY = 'edsafest_trivias';

interface GameContextType {
  activeTriviaIds: string[];
  setActiveTriviaIds: Dispatch<SetStateAction<string[]>>;
  users: User[];
  addUser: (user: User) => boolean;
  deleteUser: (username: string) => void;
  player: Player | null;
  setPlayer: Dispatch<SetStateAction<Player | null>>;
  trivias: Trivia[];
  setTrivias: Dispatch<SetStateAction<Trivia[]>>;
  currentQuestionIndex: number;
  setCurrentQuestionIndex: Dispatch<SetStateAction<number>>;
  submitAnswer: (username: string, triviaId: string, answer: string) => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

const getInitialTrivias = (): Trivia[] => {
    if (typeof window === 'undefined') {
        return initialTrivias;
    }
    try {
        const item = window.localStorage.getItem(TRIVIAS_STORAGE_KEY);
        return item ? JSON.parse(item) : initialTrivias;
    } catch (error) {
        console.warn(`Error reading localStorage key “${TRIVIAS_STORAGE_KEY}”:`, error);
        return initialTrivias;
    }
};

export function GameProvider({ children }: { children: ReactNode }) {
  const [activeTriviaIds, setActiveTriviaIds] = useState<string[]>([]);
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [player, setPlayer] = useState<Player | null>(null);
  const [trivias, setTrivias] = useState<Trivia[]>(getInitialTrivias);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  useEffect(() => {
    try {
        window.localStorage.setItem(TRIVIAS_STORAGE_KEY, JSON.stringify(trivias));
    } catch (error) {
        console.warn(`Error setting localStorage key “${TRIVIAS_STORAGE_KEY}”:`, error);
    }
  }, [trivias]);


  const addUser = useCallback((user: User): boolean => {
    if (users.some(u => u.username === user.username)) {
      return false; // User already exists
    }
    setUsers(prevUsers => [...prevUsers, user]);
    return true;
  }, [users]);

  const deleteUser = useCallback((username: string) => {
    setUsers(prevUsers => prevUsers.filter(user => user.username !== username && user.role !== 'admin'));
  }, []);

  const submitAnswer = useCallback((username: string, triviaId: string, answer: string) => {
    const activeTrivia = trivias.find(t => t.id === triviaId);
    if (!activeTrivia || !player || player.username !== username) return;

    const currentQuestion = activeTrivia.questions[currentQuestionIndex];
    if (currentQuestion && currentQuestion.correctAnswer === answer) {
        setPlayer(prevPlayer => 
            prevPlayer ? { ...prevPlayer, score: prevPlayer.score + 10 } : null
        );
    }
  }, [trivias, currentQuestionIndex, player]);

  return (
    <GameContext.Provider value={{ 
        activeTriviaIds, setActiveTriviaIds,
        users, addUser, deleteUser, 
        player, setPlayer,
        trivias, setTrivias,
        currentQuestionIndex, setCurrentQuestionIndex,
        submitAnswer
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
