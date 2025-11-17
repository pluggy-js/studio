

"use client";

import { createContext, useContext, useState, ReactNode, Dispatch, SetStateAction, useCallback, useEffect } from 'react';
import type { User, Question, Player, Trivia, UserAnswers, Prize } from '@/lib/types';
import initialPrizesData from '@/lib/placeholder-images.json';
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  query,
  where,
  getDocs
} from "firebase/firestore";
import { onSnapshot } from "firebase/firestore";



const initialUsers: User[] = [
  { legajo: '111', username: 'juan', password: 'EDSA2025', role: 'user', userType: 'empleado', score: 300, seniorityScore: 100, peladoScore: 0, raffleScore: 0, lastLogin: null, completedTrivias: [], answers: {}, raffleNumber: null },
  { legajo: '222', username: 'maria', password: 'EDSA2025', role: 'user', userType: 'empleado', score: 150, seniorityScore: 50, peladoScore: 0, raffleScore: 0, lastLogin: null, completedTrivias: [], answers: {}, raffleNumber: null },
  { legajo: '333', username: 'pedro', password: 'EDSA2025', role: 'user', userType: 'invitado', score: 50, seniorityScore: 0, peladoScore: 0, raffleScore: 0, lastLogin: null, completedTrivias: [], answers: {}, raffleNumber: null },
  { legajo: 'admin', username: 'admin', password: 'MmTurf1998', role: 'admin', userType: 'empleado', score: 0, lastLogin: null, completedTrivias: [], answers: {}, raffleNumber: null },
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
        points: 10,
      },
      {
        id: "1-2",
        text: "¿En qué año se fundó la empresa?",
        options: ["2005", "2010", "2015", "2020"],
        correctAnswer: "2010",
        timer: 20,
        points: 15,
      },
    ]
  }
];

const initialPrizes: Prize[] = initialPrizesData.placeholderImages;

const TRIVIAS_STORAGE_KEY = 'edsafest_trivias';
const USERS_STORAGE_KEY = 'edsafest_users';
const ACTIVE_TRIVIAS_STORAGE_KEY = 'edsafest_active_trivias';
const PLAYER_STORAGE_KEY = 'edsafest_player';
const RAFFLE_ENABLED_STORAGE_KEY = 'edsafest_raffle_enabled';
const PRIZES_STORAGE_KEY = 'edsafest_prizes';
const PRIZE_URLS_ENABLED_STORAGE_KEY = 'edsafest_prize_urls_enabled';
const TRIVIA_POINTS_LIMIT_KEY = 'edsafest_trivia_points_limit';
const CURRENT_QUESTION_INDEX_KEY = 'edsafest_current_question_index';


interface GameContextType {
  activeTriviaIds: string[];
  setActiveTriviaIds: Dispatch<SetStateAction<string[]>>;
  users: User[];
  setUsers: Dispatch<SetStateAction<User[]>>;
  addUser: (user: Omit<User, 'role' | 'score' | 'lastLogin' | 'legajo'> & { score: number, seniorityScore: number, legajo: string, userType: 'empleado' | 'invitado' }) => boolean;
  deleteUser: (username: string) => void;
  updateUserScore: (username: string, amount: number) => void;
  updateUserPeladoScore: (username: string, amount: number) => void;
  updateUserRaffleScore: (username: string, amount: number) => void;
  resetUserPassword: (username: string) => void;
  changeUserPassword: (username: string, newPassword: string) => void;
  player: Player | null;
  setPlayer: (player: Player | null) => void;
  trivias: Trivia[];
  setTrivias: Dispatch<SetStateAction<Trivia[]>>;
  prizes: Prize[];
  setPrizes: Dispatch<SetStateAction<Prize[]>>;
  submitAnswer: (username: string, triviaId: string, questionId: string, answer: string | null) => void;
  updateLastLogin: (username: string) => void;
  raffleEnabled: boolean;
  setRaffleEnabled: Dispatch<SetStateAction<boolean>>;
  prizeUrlsEnabled: boolean;
  setPrizeUrlsEnabled: Dispatch<SetStateAction<boolean>>;
  triviaPointsLimit: number | null;
  setTriviaPointsLimit: Dispatch<SetStateAction<number | null>>;
  finalizeTrivia: (username: string, triviaId: string) => void;
  selectRaffleNumber: (username: string, number: number) => boolean;
  setInitialScore: () => void;
  clearPreviousScore: () => void;
  resetRaffle: () => void;
  removeRaffleNumberByNumber: (number: number) => void;
  resetTriviaForAllUsers: (triviaId: string) => void;
  showPasswordChange: boolean;
  setShowPasswordChange: Dispatch<SetStateAction<boolean>>;
  currentQuestionIndex: number;
  setCurrentQuestionIndex: Dispatch<SetStateAction<number>>;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

const getFromStorage = <T>(key: string, fallback: T): T => {
    if (typeof window === 'undefined') {
        return fallback;
    }
    try {
        const item = window.localStorage.getItem(key);
        if (item === null) {
            return fallback;
        }
        
        // Special handling for initial users to ensure admin exists and new fields are applied.
        if (key === USERS_STORAGE_KEY) {
            const parsedUsers = JSON.parse(item) as User[];
            const adminUser = parsedUsers.find(u => u.username === 'admin');

            // If the stored data has the old admin password, force a reset to the initial state.
            if (adminUser && adminUser.password === 'admin') {
                return fallback;
            }

            if (!adminUser) {
                return fallback;
            }
            
            // Ensure seniorityScore, peladoScore, and legajo exist on all users
            const usersWithDefaults = parsedUsers.map((u, i) => ({
              ...initialUsers.find(iu => iu.username === u.username),
              ...u,
              legajo: u.legajo ?? (initialUsers.find(iu => iu.username === u.username)?.legajo || `${111 + i}`),
              seniorityScore: u.seniorityScore ?? 0,
              peladoScore: u.peladoScore ?? 0,
              raffleScore: u.raffleScore ?? 0,
              userType: u.userType ?? 'empleado',
            }));
            return usersWithDefaults as T;
        }

        if (key === PRIZES_STORAGE_KEY) {
            const parsedPrizes = JSON.parse(item) as Prize[];
            const prizesWithDefaults = parsedPrizes.map(p => ({
                ...initialPrizes.find(ip => ip.id === p.id),
                ...p,
                productUrl: p.productUrl ?? initialPrizes.find(ip => ip.id === p.id)?.productUrl,
            }));
            return prizesWithDefaults as T;
        }


        return JSON.parse(item);
    } catch (error) {
        console.warn(`Error reading localStorage key “${key}”:`, error);
        return fallback;
    }
};

const setToStorage = (key: string, value: any) => {
    if (typeof window === 'undefined') return;
    try {
        window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.warn(`Error setting localStorage key “${key}”:`, error);
    }
};


export function GameProvider({ children }: { children: ReactNode }) {
  const [activeTriviaIds, setActiveTriviaIds] = useState<string[]>(() => getFromStorage(ACTIVE_TRIVIAS_STORAGE_KEY, ["1"]));
  const [users, setUsers] = useState<User[]>([]);
  const [player, _setPlayer] = useState<Player | null>(() => getFromStorage(PLAYER_STORAGE_KEY, null));
  const [trivias, setTrivias] = useState<Trivia[]>(() => getFromStorage(TRIVIAS_STORAGE_KEY, initialTrivias));
  const [prizes, setPrizes] = useState<Prize[]>(() => getFromStorage(PRIZES_STORAGE_KEY, initialPrizes));
  const [raffleEnabled, setRaffleEnabled] = useState<boolean>(() => getFromStorage(RAFFLE_ENABLED_STORAGE_KEY, false));
  const [prizeUrlsEnabled, setPrizeUrlsEnabled] = useState<boolean>(() => getFromStorage(PRIZE_URLS_ENABLED_STORAGE_KEY, true));
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [triviaPointsLimit, setTriviaPointsLimit] = useState<number | null>(() => getFromStorage(TRIVIA_POINTS_LIMIT_KEY, null));
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(() => getFromStorage(CURRENT_QUESTION_INDEX_KEY, 0));


  useEffect(() => {
    setToStorage(TRIVIAS_STORAGE_KEY, trivias);
  }, [trivias]);

  useEffect(() => {
    setToStorage(USERS_STORAGE_KEY, users);
  }, [users]);
  
  useEffect(() => {
    setToStorage(ACTIVE_TRIVIAS_STORAGE_KEY, activeTriviaIds);
  }, [activeTriviaIds]);
  
  useEffect(() => {
    setToStorage(PLAYER_STORAGE_KEY, player);
  }, [player]);

  useEffect(() => {
    setToStorage(RAFFLE_ENABLED_STORAGE_KEY, raffleEnabled);
  }, [raffleEnabled]);

  useEffect(() => {
    setToStorage(PRIZE_URLS_ENABLED_STORAGE_KEY, prizeUrlsEnabled);
  }, [prizeUrlsEnabled]);

  useEffect(() => {
    setToStorage(PRIZES_STORAGE_KEY, prizes);
  }, [prizes]);
  
  useEffect(() => {
    setToStorage(TRIVIA_POINTS_LIMIT_KEY, triviaPointsLimit);
  }, [triviaPointsLimit]);

  useEffect(() => {
    setToStorage(CURRENT_QUESTION_INDEX_KEY, currentQuestionIndex);
  }, [currentQuestionIndex]);

  // Effect to check password on initial load/refresh
  useEffect(() => {
    if (player) {
      const userProfile = users.find(u => u.username === player.username);
      if (userProfile && userProfile.password === 'EDSA2025' && userProfile.role === 'user') {
        setShowPasswordChange(true);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player?.username]); // Runs when player is loaded from storage

  useEffect(() => {
    const q = collection(db, "users");
  
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data: User[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as User[];
  
      setUsers(data);
    });
  
    return () => unsubscribe();
  }, []);
  


  const updateLastLogin = useCallback((username: string) => {
    setUsers(prevUsers => 
      prevUsers.map(u => 
        u.username === username ? { ...u, lastLogin: new Date().toISOString() } : u
      )
    );
  }, []);

  const setPlayer = useCallback((newPlayer: Player | null) => {
    _setPlayer(prevPlayer => {
      if (newPlayer === null) {
        setShowPasswordChange(false);
        return null;
      }
      const userProfile = users.find(u => u.username === newPlayer.username);
      if (userProfile) {
        // Show password change modal if password is 'EDSA2025'
        if (userProfile.password === 'EDSA2025' && userProfile.role === 'user') {
          setShowPasswordChange(true);
        }

        const updatedPlayer = {
          ...newPlayer,
          score: userProfile.score,
          answers: userProfile.answers || {},
          completedTrivias: userProfile.completedTrivias || [],
          raffleNumber: userProfile.raffleNumber || null,
        };
        if (userProfile.role !== 'admin') {
          updateLastLogin(newPlayer.username);
        }
        return updatedPlayer;
      }
      return newPlayer;
    });
  }, [users, updateLastLogin]);

  
  const setInitialScore = useCallback(() => {
    _setPlayer(p => {
        if (!p) return null;
        return { ...p, previousScore: p.score };
    });
  }, []);

  const clearPreviousScore = useCallback(() => {
    _setPlayer(p => {
        if (!p || p.previousScore === undefined) return p;
        const { previousScore, ...rest } = p;
        return rest;
    });
  }, []);
  const addUser = useCallback(async (user: {
    legajo: string;
    username: string;
    password: string;
    userType: 'empleado' | 'invitado';
    seniorityScore: number;
  }) => {
  
    // 1. Validar si ya existe alguien con ese legajo
    const q = query(
      collection(db, "users"),
      where("legajo", "==", user.legajo)
    );
  
    const existing = await getDocs(q);
  
    if (!existing.empty) {
      return { success: false, message: "El DNI ya está registrado." };
    }
  
    // 2. Crear estructura EXACTA de usuario como la tuya
    const newUser = {
      legajo: user.legajo,
      username: user.username,
      password: user.password,
      role: "user",
      userType: user.userType,
      score: user.seniorityScore,
      seniorityScore: user.seniorityScore,
      peladoScore: 0,
      raffleScore: 0,
      completedTrivias: [],
      answers: {},
      raffleNumber: null,
      lastLogin: null,
    };
  
    // 3. Guardar en Firestore
    await addDoc(collection(db, "users"), newUser);
  
    // 4. DEVOLVER éxito
    return { success: true };
  }, []);
  

  const deleteUser = useCallback((username: string) => {
    setUsers(prevUsers => {
      const updatedUsers = prevUsers.filter(user => user.username !== username);
      const newActiveUsersCount = updatedUsers.filter(u => u.role === 'user' && u.lastLogin !== null && u.userType === 'empleado').length;

      const finalUsers = updatedUsers.map(user => {
        if (user.raffleNumber && user.raffleNumber > newActiveUsersCount) {
          return { ...user, raffleNumber: null };
        }
        return user;
      });

      _setPlayer(p => {
        if (p && p.raffleNumber && p.raffleNumber > newActiveUsersCount) {
          return { ...p, raffleNumber: null };
        }
        return p;
      });

      return finalUsers;
    });
  }, []);

  const updateUserScore = useCallback((username: string, amount: number) => {
      setUsers(prevUsers => 
          prevUsers.map(u => {
              if (u.username === username) {
                const currentSeniority = u.seniorityScore || 0;
                const currentPeladoScore = u.peladoScore || 0;
                const currentRaffleScore = u.raffleScore || 0;
                const currentTriviaScore = u.score - currentSeniority - currentPeladoScore - currentRaffleScore;
                
                const newTriviaScore = Math.max(0, currentTriviaScore + amount);
                const newTotalScore = newTriviaScore + currentSeniority + currentPeladoScore + currentRaffleScore;

                return { ...u, score: newTotalScore };
              }
              return u;
          })
      );
      _setPlayer(prevPlayer => {
        if (prevPlayer && prevPlayer.username === username) {
            const user = users.find(u => u.username === username);
            const currentSeniority = user?.seniorityScore || 0;
            const currentPeladoScore = user?.peladoScore || 0;
            const currentRaffleScore = user?.raffleScore || 0;
            const currentTriviaScore = prevPlayer.score - currentSeniority - currentPeladoScore - currentRaffleScore;

            const newTriviaScore = Math.max(0, currentTriviaScore + amount);
            const newTotalScore = newTriviaScore + currentSeniority + currentPeladoScore + currentRaffleScore;

            return { ...prevPlayer, score: newTotalScore };
        }
        return prevPlayer;
      });
  }, [users]);
  
  const updateUserPeladoScore = useCallback((username: string, amount: number) => {
      setUsers(prevUsers => 
          prevUsers.map(u => {
              if (u.username === username) {
                const currentPeladoScore = u.peladoScore || 0;
                const newPeladoScore = Math.max(0, currentPeladoScore + amount);
                const scoreDifference = newPeladoScore - currentPeladoScore;
                return { 
                    ...u, 
                    peladoScore: newPeladoScore,
                    score: u.score + scoreDifference 
                };
              }
              return u;
          })
      );
      _setPlayer(prevPlayer => {
        if (prevPlayer && prevPlayer.username === username) {
            const user = users.find(u => u.username === username);
            const currentPeladoScore = user?.peladoScore || 0;
            const newPeladoScore = Math.max(0, currentPeladoScore + amount);
            const scoreDifference = newPeladoScore - currentPeladoScore;
            return { ...prevPlayer, score: prevPlayer.score + scoreDifference };
        }
        return prevPlayer;
      });
  }, [users]);

  const updateUserRaffleScore = useCallback((username: string, amount: number) => {
      setUsers(prevUsers => 
          prevUsers.map(u => {
              if (u.username === username) {
                const currentRaffleScore = u.raffleScore || 0;
                const newRaffleScore = Math.max(0, currentRaffleScore + amount);
                const scoreDifference = newRaffleScore - currentRaffleScore;
                return { 
                    ...u, 
                    raffleScore: newRaffleScore,
                    score: u.score + scoreDifference 
                };
              }
              return u;
          })
      );
      _setPlayer(prevPlayer => {
        if (prevPlayer && prevPlayer.username === username) {
            const user = users.find(u => u.username === username);
            const currentRaffleScore = user?.raffleScore || 0;
            const newRaffleScore = Math.max(0, currentRaffleScore + amount);
            const scoreDifference = newRaffleScore - currentRaffleScore;
            return { ...prevPlayer, score: prevPlayer.score + scoreDifference };
        }
        return prevPlayer;
      });
  }, [users]);


  const resetUserPassword = useCallback((username: string) => {
    setUsers(prevUsers =>
      prevUsers.map(u =>
        u.username === username ? { ...u, password: "EDSA2025" } : u
      )
    );
  }, []);
  
  const changeUserPassword = useCallback((username: string, newPassword: string) => {
    setUsers(prevUsers =>
      prevUsers.map(u =>
        u.username === username ? { ...u, password: newPassword } : u
      )
    );
  }, []);

  const selectRaffleNumber = useCallback((username: string, number: number): boolean => {
    let success = false;
    setUsers(prevUsers => {
        const numberIsTaken = prevUsers.some(u => u.raffleNumber === number);
        if (numberIsTaken) {
            success = false;
            return prevUsers;
        }

        success = true;
        return prevUsers.map(u =>
            u.username === username ? { ...u, raffleNumber: number } : u
        );
    });

    if (success) {
        _setPlayer(prevPlayer => 
            prevPlayer && prevPlayer.username === username 
            ? { ...prevPlayer, raffleNumber: number } 
            : prevPlayer
        );
    }
    return success;
  }, []);

  const submitAnswer = useCallback((username: string, triviaId: string, questionId: string, answer: string | null) => {
    let updatedUserForPlayer: User | null = null;
    
    setUsers(prevUsers => {
        const user = prevUsers.find(u => u.username === username);

        if (!user || user.completedTrivias?.includes(triviaId)) {
            return prevUsers;
        }

        const updatedUsers = prevUsers.map(u => {
            if (u.username === username) {
                const activeTrivia = trivias.find(t => t.id === triviaId);
                const currentQuestion = activeTrivia?.questions.find(q => q.id === questionId);
                if (!currentQuestion) return u;

                const isCorrect = currentQuestion.correctAnswer === answer;
                let scoreGained = 0;

                if (isCorrect) {
                    const currentTriviaPoints = u.score - (u.seniorityScore || 0) - (u.peladoScore || 0) - (u.raffleScore || 0);
                    if (triviaPointsLimit === null || currentTriviaPoints < triviaPointsLimit) {
                         scoreGained = currentQuestion.points || 10;
                    }
                }

                const newAnswers = { ...(u.answers || {}) };
                if (!newAnswers[triviaId]) {
                    newAnswers[triviaId] = {};
                }
                newAnswers[triviaId][questionId] = isCorrect;
                
                const updatedUser = {
                    ...u,
                    score: u.score + scoreGained,
                    answers: newAnswers,
                };
                
                updatedUserForPlayer = updatedUser;
                return updatedUser;
            }
            return u;
        });

        // Update player state after users state has been prepared.
        // This is safe to do inside the setUsers callback.
        if (updatedUserForPlayer) {
          _setPlayer(p => {
              if (!p || p.username !== username) return p;
              return {
                  ...p,
                  score: updatedUserForPlayer!.score,
                  answers: updatedUserForPlayer!.answers,
              };
          });
        }
        
        return updatedUsers;
    });
}, [trivias, triviaPointsLimit]);


  const finalizeTrivia = useCallback((username: string, triviaId: string) => {
    let updatedUser: User | null = null;
    
    setUsers(prevUsers =>
      prevUsers.map(u => {
        if (u.username === username) {
          const completed = u.completedTrivias || [];
          if (completed.includes(triviaId)) {
            updatedUser = u;
            return u;
          }
          updatedUser = {
            ...u,
            completedTrivias: [...completed, triviaId],
          };
          return updatedUser;
        }
        return u;
      })
    );

    _setPlayer(p => {
        if (!p || p.username !== username || !updatedUser) return p;
        return {
            ...p,
            completedTrivias: updatedUser.completedTrivias,
        };
    });
  }, []);

  const resetRaffle = useCallback(() => {
    setUsers(prevUsers =>
      prevUsers.map(u => ({ ...u, raffleNumber: null }))
    );
    _setPlayer(prevPlayer => 
      prevPlayer ? { ...prevPlayer, raffleNumber: null } : null
    );
  }, []);
  
  const removeRaffleNumberByNumber = useCallback((number: number) => {
    setUsers(prevUsers => {
        const updatedUsers = prevUsers.map(u => (u.raffleNumber === number ? { ...u, raffleNumber: null } : u));
        
        _setPlayer(p => {
            if (p && p.raffleNumber === number) {
                return { ...p, raffleNumber: null };
            }
            return p;
        });
        
        return updatedUsers;
    });
  }, []);

  const resetTriviaForAllUsers = useCallback((triviaId: string) => {
    setUsers(prevUsers => 
      prevUsers.map(u => {
        const newCompletedTrivias = u.completedTrivias?.filter(id => id !== triviaId);
        return { ...u, completedTrivias: newCompletedTrivias };
      })
    );
    _setPlayer(p => {
      if (!p) return null;
      const newCompletedTrivias = p.completedTrivias?.filter(id => id !== triviaId);
      return { ...p, completedTrivias: newCompletedTrivias };
    });
  }, []);


  const value = {
    activeTriviaIds, setActiveTriviaIds,
    users, setUsers, addUser, deleteUser, updateUserScore, updateUserPeladoScore, updateUserRaffleScore, resetUserPassword, changeUserPassword,
    player, setPlayer,
    trivias, setTrivias,
    prizes, setPrizes,
    submitAnswer,
    updateLastLogin,
    raffleEnabled, setRaffleEnabled,
    prizeUrlsEnabled, setPrizeUrlsEnabled,
    triviaPointsLimit, setTriviaPointsLimit,
    finalizeTrivia,
    selectRaffleNumber,
    setInitialScore,
    clearPreviousScore,
    resetRaffle,
    removeRaffleNumberByNumber,
    resetTriviaForAllUsers,
    showPasswordChange,
    setShowPasswordChange,
    currentQuestionIndex,
    setCurrentQuestionIndex,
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
