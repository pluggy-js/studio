"use client";

import { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction, useCallback } from 'react';
import type { User } from '@/lib/types';

type GameState = 'waiting' | 'started' | 'finished';

const initialUsers: User[] = [
  { username: 'juan', password: '123', role: 'user' },
  { username: 'maria', password: '123', role: 'user' },
  { username: 'pedro', password: '123', role: 'user' },
  { username: 'admin', password: 'admin', role: 'admin' },
];

interface GameContextType {
  gameState: GameState;
  setGameState: Dispatch<SetStateAction<GameState>>;
  users: User[];
  addUser: (user: User) => boolean;
  deleteUser: (username: string) => void;
  waitingUsers: User[];
  addWaitingUser: (user: User) => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: ReactNode }) {
  const [gameState, setGameState] = useState<GameState>('waiting');
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [waitingUsers, setWaitingUsers] = useState<User[]>([]);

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

  return (
    <GameContext.Provider value={{ gameState, setGameState, users, addUser, deleteUser, waitingUsers, addWaitingUser }}>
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
