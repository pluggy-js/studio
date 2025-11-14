
'use client';

import { useGame } from '@/context/GameContext';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Play, BarChart2, Check, Trophy, Ticket } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import type { User } from '@/lib/types';
import { AnimatedCounter } from '@/components/ui/animated-counter';
import { Progress } from '@/components/ui/progress';
import { EdsaCoinIcon, MissionIcon } from '@/components/Logo';
import { cn } from '@/lib/utils';
import Image from 'next/image';

export default function DashboardHomePage() {
  const { player, users, trivias, activeTriviaIds, setCurrentQuestionIndex, setInitialScore, clearPreviousScore } = useGame();
  const router = useRouter();

  const handlePlay = (triviaId: string) => {
    if (!player) return;
    setInitialScore();
    setCurrentQuestionIndex(0);
    router.push(`/game?user=${player.username}&triviaId=${triviaId}`);
  };

  const handleViewResults = (triviaId: string) => {
    router.push(`/results?triviaId=${triviaId}`);
  };
  
  useEffect(() => {
    if (player?.previousScore !== undefined) {
      const timer = setTimeout(() => {
        clearPreviousScore();
      }, 2000); 
      return () => clearTimeout(timer);
    }
  }, [player, clearPreviousScore]);


  const activeTrivias = trivias.filter(t => activeTriviaIds.includes(t.id));

  const currentUser = useMemo((): User | undefined => {
    if (!player) return undefined;
    return users.find(u => u.username === player.username);
  }, [player, users]);

  if (!player || !currentUser) {
    return null;
  }
  
  const fromScore = player.previousScore ?? player.score;
  const toScore = player.score;
  
  const completedTriviasCount = currentUser.completedTrivias?.filter(id => activeTriviaIds.includes(id)).length || 0;
  const totalActiveTrivias = activeTrivias.length;
  const remainingTrivias = totalActiveTrivias - completedTriviasCount;
  
  const missionsProgress = totalActiveTrivias > 0 ? (completedTriviasCount / totalActiveTrivias) * 100 : 0;
  const allMissionsCompleted = remainingTrivias <= 0 && totalActiveTrivias > 0;

  return (
    <div className="grid gap-6">
      <div className="bg-card/80 border border-border p-6 rounded-2xl neon-shadow">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-6">
              <div className="flex items-center gap-4">
                  <Image src="/mi-confeti.png" alt="Confeti" width={48} height={48} />
                  <div>
                    <h1 className="text-2xl font-bold">¡BIENVENIDO,</h1>
                    <p className="text-4xl font-extrabold text-amber-400 -mt-2">{player.username.toUpperCase()}!</p>
                    <p className="text-sm text-muted-foreground font-bold">PANEL DE JUGADOR EDSAFEST</p>
                  </div>
              </div>
              <div className="bg-background/70 p-4 rounded-xl text-center w-full sm:w-auto">
                {player.raffleNumber ? (
                  <>
                    <Ticket className="h-10 w-10 mx-auto text-primary"/>
                    <p className="text-3xl font-bold text-primary mt-1">#{String(player.raffleNumber).padStart(3, '0')}</p>
                    <p className="text-xs text-muted-foreground font-semibold mt-1">Tu Nº de Sorteo</p>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full px-4">
                    <p className="text-xs text-muted-foreground text-center">Aún no tienes un ticket de sorteo asignado</p>
                  </div>
                )}
              </div>
          </div>
      </div>
      
      <div className="bg-card/80 border border-border p-6 rounded-2xl neon-border">
          <div className="flex items-center gap-3 mb-4">
            <EdsaCoinIcon className="w-8 h-8 text-amber-400"/>
            <h2 className="text-xl font-bold text-amber-400">TUS EDSACOINS</h2>
          </div>
          <div className="flex items-baseline gap-3">
            <p className="text-6xl font-bold text-cyan-400">
                <AnimatedCounter from={fromScore} to={toScore} />
            </p>
          </div>
          <Progress 
            value={allMissionsCompleted ? 100 : missionsProgress} 
            className="w-full mt-4 h-3 bg-slate-800" 
            indicatorClassName={cn(
              "bg-gradient-to-r from-cyan-400 to-primary",
              allMissionsCompleted && "from-green-400 to-emerald-500"
            )}
          />
          <p className={cn(
            "text-center font-semibold text-cyan-400 text-sm mt-2",
            allMissionsCompleted && "text-green-400"
          )}>
            {remainingTrivias > 0
              ? `¡TE QUEDAN ${remainingTrivias} ${remainingTrivias === 1 ? 'MISIÓN' : 'MISIONES'} POR DELANTE!`
              : '¡COMPLETASTE TODAS LAS MISIONES!'}
          </p>
      </div>

      <div className="bg-card/80 border border-border p-6 rounded-2xl neon-border">
         <div className="flex items-center gap-3 mb-4">
            <MissionIcon className="w-8 h-8 text-amber-400"/>
            <h2 className="text-xl font-bold text-amber-400">TUS MISIONES</h2>
          </div>
        {activeTrivias.length > 0 ? (
            <div className="grid gap-4">
            {activeTrivias.map(trivia => {
                const isCompleted = currentUser?.completedTrivias?.includes(trivia.id);
                return (
                    <div key={trivia.id} className="bg-background/70 border border-border/50 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="bg-secondary p-3 rounded-lg">
                                <Trophy className="w-6 h-6 text-amber-400" />
                            </div>
                            <div>
                                <p className="font-bold text-lg">{trivia.name}</p>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground font-semibold">
                                    <span>{trivia.questions.length} PREGUNTAS</span>
                                    {isCompleted && (
                                        <>
                                            <span className="text-muted-foreground/50">•</span>
                                            <div className="flex items-center gap-1 text-green-400">
                                                <span>COMPLETADA</span>
                                                <Check className="w-4 h-4"/>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-2 w-full sm:w-auto">
                           {!isCompleted ? (
                                <Button 
                                    onClick={() => handlePlay(trivia.id)} 
                                    className="w-full sm:w-auto bg-primary/20 text-primary-foreground border border-primary hover:bg-primary/40"
                                >
                                    Jugar Trivia
                                </Button>
                            ) : (
                                <Button
                                    onClick={() => handleViewResults(trivia.id)}
                                    variant="outline"
                                    className="w-full sm:w-auto bg-secondary/50 border-border"
                                >
                                    Ver Resultados
                                </Button>
                            )}
                        </div>
                    </div>
                )
            })}
            </div>
        ) : (
             <div className="text-center py-8 px-6 bg-background/50 rounded-lg">
                <p className="font-bold">No hay misiones por ahora</p>
                <p className="text-sm text-muted-foreground mt-1">
                    Vuelve a intentarlo más tarde.
                </p>
            </div>
        )}
      </div>
    </div>
  );
}
