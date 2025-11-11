
'use client';

import { useGame } from '@/context/GameContext';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, BarChart2 } from 'lucide-react';
import { useEffect, useMemo } from 'react';
import type { User } from '@/lib/types';
import { Coins, Ticket } from 'lucide-react';
import { AnimatedCounter } from '@/components/ui/animated-counter';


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
    // Clear the previous score after a short delay to allow animation to complete
    // and prevent re-animating on re-renders.
    if (player?.previousScore !== undefined) {
      const timer = setTimeout(() => {
        clearPreviousScore();
      }, 2000); // Duration should be slightly longer than animation
      return () => clearTimeout(timer);
    }
  }, [player, clearPreviousScore]);


  const activeTrivias = trivias.filter(t => activeTriviaIds.includes(t.id));

  const currentUser = useMemo((): User | undefined => {
    if (!player) return undefined;
    return users.find(u => u.username === player.username);
  }, [player, users]);

  if (!player) {
    return null;
  }
  
  const fromScore = player.previousScore ?? player.score;
  const toScore = player.score;

  return (
    <div className="grid gap-8">
      <Card>
          <CardHeader className="flex flex-row justify-between items-start">
              <div>
                <CardTitle className="text-3xl font-headline">¡Hola, {player.username}!</CardTitle>
                <CardDescription>Bienvenido al panel de EDSAFEST Trivia.</CardDescription>
              </div>
              <div className="text-right">
                <p className="font-bold text-sm text-muted-foreground flex items-center justify-end gap-2"><Ticket className="h-4 w-4"/> Tu número del sorteo</p>
                <p className="text-4xl font-bold text-primary">{player.raffleNumber || '-'}</p>
              </div>
          </CardHeader>
          <CardContent>
              <p className="text-muted-foreground">Tus EDSACoins</p>
              <div className="flex items-center gap-2">
                <Coins className="h-8 w-8 text-primary" />
                <p className="text-4xl font-bold">
                    <AnimatedCounter from={fromScore} to={toScore} />
                </p>
              </div>
          </CardContent>
      </Card>
      <div>
        <h2 className="text-2xl font-bold font-headline mb-4">Juegos Activos</h2>
        {activeTrivias.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {activeTrivias.map(trivia => {
                const isCompleted = currentUser?.completedTrivias?.includes(trivia.id);
                return (
                    <Card key={trivia.id} className={`flex flex-col ${isCompleted ? 'bg-muted/70' : ''}`}>
                        <CardHeader>
                            <CardTitle>{trivia.name}</CardTitle>
                            <CardDescription>{trivia.questions.length} preguntas</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            {isCompleted ? (
                                <p className="text-sm font-semibold text-muted-foreground">
                                    Ya completaste esta trivia.
                                </p>
                            ) : (
                                <p className="text-sm font-semibold text-green-600 dark:text-green-400">
                                ¡Esta trivia está activa ahora mismo!
                                </p>
                            )}
                        </CardContent>
                        <CardFooter className="flex flex-col gap-2">
                            <Button 
                                onClick={() => handlePlay(trivia.id)} 
                                className="w-full"
                                disabled={isCompleted}
                            >
                            <Play className="mr-2 h-4 w-4" />
                            Jugar Trivia
                            </Button>
                             {isCompleted && (
                                <Button
                                    onClick={() => handleViewResults(trivia.id)}
                                    variant="secondary"
                                    className="w-full"
                                >
                                    <BarChart2 className="mr-2 h-4 w-4" />
                                    Ver Resultados
                                </Button>
                            )}
                        </CardFooter>
                    </Card>
                )
            })}
            </div>
        ) : (
            <Card>
                <CardHeader>
                    <CardTitle>No hay juegos por ahora</CardTitle>
                    <CardDescription>
                        El administrador no ha activado ninguna trivia en este momento. Vuelve a intentarlo más tarde.
                    </CardDescription>
                </CardHeader>
            </Card>
        )}
      </div>
    </div>
  );
}
