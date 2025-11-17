
"use client";

import { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction, useCallback, useEffect } from 'react';
import type { User, Trivia, Player, Prize, GlobalConfig } from '@/lib/types';
import { db } from "@/lib/firebase";
import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  getDocs,
  onSnapshot,
  increment,
  arrayUnion,
  arrayRemove,
  writeBatch,
  getDoc
} from "firebase/firestore";

const PLAYER_STORAGE_KEY = 'edsafest_player';

// Helper to get player from localStorage
const getPlayerFromStorage = (): Player | null => {
  if (typeof window === 'undefined') return null;
  try {
    const item = window.localStorage.getItem(PLAYER_STORAGE_KEY);
    return item ? JSON.parse(item) : null;
  } catch (error) {
    console.warn(`Error reading localStorage key “${PLAYER_STORAGE_KEY}”:`, error);
    return null;
  }
};

// Helper to set player to localStorage
const setPlayerToStorage = (player: Player | null) => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(player));
  } catch (error) {
    console.warn(`Error setting localStorage key “${PLAYER_STORAGE_KEY}”:`, error);
  }
};

// Define a more specific type for the context
interface GameContextType {
  // State from Firestore
  users: User[];
  trivias: Trivia[];
  prizes: Prize[];
  globalConfig: GlobalConfig | null;

  // Local state
  player: Player | null;
  setPlayer: (player: Player | null) => void;
  showPasswordChange: boolean;
  setShowPasswordChange: Dispatch<SetStateAction<boolean>>;
  currentQuestionIndex: number;
  setCurrentQuestionIndex: Dispatch<SetStateAction<number>>;
  
  // Admin-specific actions (write to Firestore)
  addUser: (user: Omit<User, 'id' | 'role' | 'score' | 'lastLogin'>) => Promise<{ success: boolean; message?: string }>;
  deleteUser: (userId: string) => Promise<void>;
  updateUserScore: (userId: string, amount: number) => Promise<void>;
  updateUserPeladoScore: (userId: string, amount: number) => Promise<void>;
  updateUserRaffleScore: (userId: string, amount: number) => Promise<void>;
  resetUserPassword: (userId: string) => Promise<void>;
  addOrUpdateTrivia: (trivia: Omit<Trivia, 'id'> & { id?: string }) => Promise<void>;
  deleteTrivia: (triviaId: string) => Promise<void>;
  addOrUpdatePrize: (prize: Omit<Prize, 'id'> & { id?: string }) => Promise<void>;
  deletePrize: (prizeId: string) => Promise<void>;
  updateGlobalConfig: (newConfig: Partial<GlobalConfig>) => Promise<void>;
  resetTriviaForAllUsers: (triviaId: string) => Promise<void>;
  
  // User-specific actions (write to Firestore)
  changeUserPassword: (userId: string, newPassword: string) => Promise<void>;
  submitAnswer: (userId: string, triviaId: string, questionId: string, answer: string | null) => Promise<void>;
  finalizeTrivia: (userId: string, triviaId: string) => Promise<void>;
  selectRaffleNumber: (userId: string, number: number) => Promise<boolean>;
  
  // Local UI actions
  setInitialScore: () => void;
  clearPreviousScore: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: ReactNode }) {
  // === Firestore-backed state ===
  const [users, setUsers] = useState<User[]>([]);
  const [trivias, setTrivias] = useState<Trivia[]>([]);
  const [prizes, setPrizes] = useState<Prize[]>([]);
  const [globalConfig, setGlobalConfig] = useState<GlobalConfig | null>(null);

  // === Local client state ===
  const [player, _setPlayer] = useState<Player | null>(getPlayerFromStorage);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

  // === Firestore Listeners ===
  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
      const data: User[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
      setUsers(data);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "trivias"), (snapshot) => {
      const data: Trivia[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Trivia));
      setTrivias(data);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, "prizes"), (snapshot) => {
      const data: Prize[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Prize));
      setPrizes(data);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const configRef = doc(db, "config", "global");
    const unsubscribe = onSnapshot(configRef, async (docSnap) => {
      if (docSnap.exists()) {
        setGlobalConfig(docSnap.data() as GlobalConfig);
      } else {
        // If config doesn't exist, create it with default values
        const defaultConfig: GlobalConfig = {
          activeTriviaIds: [],
          raffleEnabled: false,
          prizeUrlsEnabled: true,
          triviaPointsLimit: null,
        };
        try {
            await writeBatch(db).set(configRef, defaultConfig).commit();
            setGlobalConfig(defaultConfig);
        } catch (error) {
            console.error("Error creating global config:", error);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // === Player State Management ===
  const setPlayer = useCallback((newPlayer: Player | null) => {
    setPlayerToStorage(newPlayer);
    _setPlayer(newPlayer);
    
    if (newPlayer) {
      const userProfile = users.find(u => u.username === newPlayer.username);
      if (userProfile?.password === 'EDSA2025' && userProfile.role === 'user') {
        setShowPasswordChange(true);
      }
    } else {
      setShowPasswordChange(false);
    }
  }, [users]);

  // === Local UI Actions ===
  const setInitialScore = useCallback(() => {
    _setPlayer(p => p ? { ...p, previousScore: p.score } : null);
  }, []);

  const clearPreviousScore = useCallback(() => {
    _setPlayer(p => {
      if (!p || p.previousScore === undefined) return p;
      const { previousScore, ...rest } = p;
      return rest;
    });
  }, []);

  // === Firestore Write Actions ===

  // --- User Management (Admin) ---
  const addUser = useCallback(async (user: Omit<User, 'id' | 'role' | 'score' | 'lastLogin'>) => {
    const q = query(collection(db, "users"), where("legajo", "==", user.legajo));
    const existing = await getDocs(q);
    if (!existing.empty) {
      return { success: false, message: "El DNI ya está registrado." };
    }

    const newUser: Omit<User, 'id'> = {
      ...user,
      role: 'user',
      score: user.seniorityScore || 0,
      peladoScore: 0,
      raffleScore: 0,
      lastLogin: null,
      completedTrivias: [],
      answers: {},
      raffleNumber: null,
    };
    await addDoc(collection(db, "users"), newUser);
    return { success: true };
  }, []);

  const deleteUser = async (userId: string) => {
    await deleteDoc(doc(db, "users", userId));
  };
  
  const updateUserScore = async (userId: string, amount: number) => {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, { score: increment(amount) });
  };
  
  const updateUserPeladoScore = async (userId: string, amount: number) => {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, { 
      peladoScore: increment(amount),
      score: increment(amount) 
    });
  };
  
  const updateUserRaffleScore = async (userId: string, amount: number) => {
     const userRef = doc(db, "users", userId);
     await updateDoc(userRef, { 
      raffleScore: increment(amount),
      score: increment(amount) 
    });
  };

  const resetUserPassword = async (userId: string) => {
    await updateDoc(doc(db, "users", userId), { password: "EDSA2025" });
  };

  // --- Trivia, Prize, Config Management (Admin) ---
  const addOrUpdateTrivia = async (triviaData: Omit<Trivia, 'id'> & { id?: string }) => {
    if (triviaData.id) {
      const triviaRef = doc(db, "trivias", triviaData.id);
      await updateDoc(triviaRef, triviaData);
    } else {
      await addDoc(collection(db, "trivias"), triviaData);
    }
  };

  const deleteTrivia = async (triviaId: string) => {
    await deleteDoc(doc(db, "trivias", triviaId));
    // Also remove from active trivias
    await updateGlobalConfig({ activeTriviaIds: arrayRemove(triviaId) as any });
  };
  
  const addOrUpdatePrize = async (prizeData: Omit<Prize, 'id'> & { id?: string }) => {
    if (prizeData.id) {
      await updateDoc(doc(db, "prizes", prizeData.id), prizeData);
    } else {
      await addDoc(collection(db, "prizes"), prizeData);
    }
  };

  const deletePrize = async (prizeId: string) => {
    await deleteDoc(doc(db, "prizes", prizeId));
  };
  
  const updateGlobalConfig = async (newConfig: Partial<GlobalConfig>) => {
    const configRef = doc(db, "config", "global");
    await updateDoc(configRef, newConfig);
  };
  
  const resetTriviaForAllUsers = async (triviaId: string) => {
      const batch = writeBatch(db);
      users.forEach(user => {
          if (user.id && user.completedTrivias?.includes(triviaId)) {
              const userRef = doc(db, "users", user.id);
              batch.update(userRef, { completedTrivias: arrayRemove(triviaId) });
          }
      });
      await batch.commit();
  };


  // --- Player Actions ---
  const changeUserPassword = async (userId: string, newPassword: string) => {
    await updateDoc(doc(db, "users", userId), { password: newPassword });
  };

  const submitAnswer = async (userId: string, triviaId: string, questionId: string, answer: string | null) => {
    const userRef = doc(db, "users", userId);
    const user = users.find(u => u.id === userId);
    const trivia = trivias.find(t => t.id === triviaId);
    const question = trivia?.questions.find(q => q.id === questionId);

    if (!user || !trivia || !question) return;

    const isCorrect = question.correctAnswer === answer;
    let scoreGained = 0;

    if (isCorrect) {
        const currentTriviaPoints = (user.score || 0) - (user.seniorityScore || 0) - (user.peladoScore || 0) - (user.raffleScore || 0);
        if (globalConfig?.triviaPointsLimit === null || globalConfig?.triviaPointsLimit === undefined || currentTriviaPoints < globalConfig.triviaPointsLimit) {
            scoreGained = question.points || 0;
        }
    }
    
    // Using dot notation for nested map update
    const answerPath = `answers.${triviaId}.${questionId}`;
    await updateDoc(userRef, {
        [answerPath]: isCorrect,
        score: increment(scoreGained)
    });
  };

  const finalizeTrivia = async (userId: string, triviaId: string) => {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, {
        completedTrivias: arrayUnion(triviaId)
    });
  };

  const selectRaffleNumber = async (userId: string, number: number): Promise<boolean> => {
      const userRef = doc(db, "users", userId);

      // Check if number is already taken
      const q = query(collection(db, 'users'), where('raffleNumber', '==', number));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
          return false; // Number is taken
      }

      // If not taken, assign it
      await updateDoc(userRef, { raffleNumber: number });
      return true;
  };

  const value: GameContextType = {
    // State
    users,
    trivias,
    prizes,
    globalConfig,
    player,
    showPasswordChange,
    currentQuestionIndex,

    // Setters
    setPlayer,
    setShowPasswordChange,
setCurrentQuestionIndex,

    // Admin Actions
    addUser,
    deleteUser,
    updateUserScore,
    updateUserPeladoScore,
    updateUserRaffleScore,
    resetUserPassword,
    addOrUpdateTrivia,
    deleteTrivia,
    addOrUpdatePrize,
    deletePrize,
    updateGlobalConfig,
    resetTriviaForAllUsers,
    
    // Player Actions
    changeUserPassword,
    submitAnswer,
    finalizeTrivia,
    selectRaffleNumber,

    // Local UI
    setInitialScore,
    clearPreviousScore,
  };

  return (
    <GameContext.Provider value={value}>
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
