"use client";

import { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction, useCallback } from 'react';
import type { User, Question, Player } from '@/lib/types';

type GameState = 'waiting' | 'started' | 'finished';

const initialUsers: User[] = [
  { username: 'juan', password: '123', role: 'user' },
  { username: 'maria', password: '123', role: 'user' },
  { username: 'pedro', password: '123', role: 'user' },
  { username: 'admin', password: 'admin', role: 'admin' },
];

const initialQuestions: Question[] = [
  {
    id: "1",
    text: "¿Cuál es el valor principal de EDSA?",
    options: ["Innovación", "Integridad", "Colaboración", "Todas las anteriores"],
    correctAnswer: "Todas las anteriores",
    timer: 30,
  },
  {
    id: "2",
    text: "¿En qué año se fundó la empresa?",
    options: ["2005", "2010", "2015", "2020"],
    correctAnswer: "2010",
    timer: 20,
  },
];


interface GameContextType {
  gameState: GameState;
  setGameState: Dispatch<SetStateAction<GameState>>;
  users: User[];
  addUser: (user: User) => boolean;
  deleteUser: (username: string) => void;
  waitingUsers: User[];
  addWaitingUser: (user: User) => void;
  players: Player[];
  setPlayers: Dispatch<SetStateAction<Player[]>>;
  questions: Question[];
  setQuestions: Dispatch<SetStateAction<Question[]>>;
  currentQuestionIndex: number;
  setCurrentQuestionIndex: Dispatch<SetStateAction<number>>;
  submitAnswer: (username: string, answer: string) => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: ReactNode }) {
  const [gameState, setGameState] = useState<GameState>('waiting');
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [waitingUsers, setWaitingUsers] = useState<User[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [questions, setQuestions] = useState<Question[]>(initialQuestions);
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
    setWaitingUsers(prevWaiting => prevWaiting.filter(user => user.username !== username));
  }, []);

  const addWaitingUser = useCallback((user: User) => {
    setWaitingUsers(prev => {
        if (prev.find(u => u.username === user.username)) {
            return prev;
        }
        return [...prev, user];
    });
  }, []);

  const submitAnswer = useCallback((username: string, answer: string) => {
    const currentQuestion = questions[currentQuestionIndex];
    if (currentQuestion.correctAnswer === answer) {
        setPlayers(prevPlayers => 
            prevPlayers.map(p => 
                p.username === username ? { ...p, score: p.score + 10 } : p
            )
        );
    }
  }, [questions, currentQuestionIndex]);

  return (
    <GameContext.Provider value={{ 
        gameState, setGameState, 
        users, addUser, deleteUser, 
        waitingUsers, addWaitingUser,
        players, setPlayers,
        questions, setQuestions,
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
