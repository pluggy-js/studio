"use client";

import { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction, useCallback } from 'react';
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


interface GameContextType {
  activeTriviaId: string | null;
  setActiveTriviaId: Dispatch<SetStateAction<string | null>>;
  users: User[];
  addUser: (user: User) => boolean;
  deleteUser: (username: string) => void;
  player: Player | null;
  setPlayer: Dispatch<SetStateAction<Player | null>>;
  trivias: Trivia[];
  setTrivias: Dispatch<SetStateAction<Trivia[]>>;
  currentQuestionIndex: number;
  setCurrentQuestionIndex: Dispatch<SetStateAction<number>>;
  submitAnswer: (username: string, answer: string) => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: ReactNode }) {
  const [activeTriviaId, setActiveTriviaId] = useState<string | null>(null);
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [player, setPlayer] = useState<Player | null>(null);
  const [trivias, setTrivias] = useState<Trivia[]>(initialTrivias);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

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

  const submitAnswer = useCallback((username: string, answer: string) => {
    const activeTrivia = trivias.find(t => t.id === activeTriviaId);
    if (!activeTrivia || !player || player.username !== username) return;

    const currentQuestion = activeTrivia.questions[currentQuestionIndex];
    if (currentQuestion && currentQuestion.correctAnswer === answer) {
        setPlayer(prevPlayer => 
            prevPlayer ? { ...prevPlayer, score: prevPlayer.score + 10 } : null
        );
    }
  }, [trivias, activeTriviaId, currentQuestionIndex, player]);

  return (
    <GameContext.Provider value={{ 
        activeTriviaId, setActiveTriviaId,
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
