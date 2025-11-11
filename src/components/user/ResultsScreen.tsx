'use client';

import { useGame } from '@/context/GameContext';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, Home, CheckCircle2, XCircle } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { ScrollArea } from '../ui/scroll-area';
import { cn } from '@/lib/utils';

export function ResultsScreen() {
  const { player, trivias, setCurrentQuestionIndex, users } = useGame();
  const router = useRouter();
  const searchParams = useSearchParams();

  const triviaId = searchParams.get('triviaId');

  const trivia = useMemo(() => trivias.find(t => t.id === triviaId), [trivias, triviaId]);
  
  const currentUser = useMemo(() => {
    return users.find(u => u.username === player?.username);
  }, [users, player]);


  const handleGoToDashboard = () => {
    setCurrentQuestionIndex(0); // Reset for next game
    router.push('/dashboard');
  };

  if (!player || !currentUser) {
    // This effect will run on the client side to redirect
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useEffect(() => {
      router.replace('/');
    }, [router]);
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>No hay información del jugador. Volviendo al inicio...</p>
      </div>
    );
  }
  
  const triviaResults = currentUser.answers?.[triviaId || ''];

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-100 p-4 dark:bg-gray-900">
      <Card className="w-full max-w-lg text-center">
        <CardHeader>
          <Trophy className="mx-auto h-16 w-16 text-yellow-500" />
          <CardTitle className="mt-4 text-3xl font-headline">
            ¡Trivia Finalizada!
          </CardTitle>
          <CardDescription className="text-lg">
            Estos son tus resultados, {player.username}.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <p className="text-muted-foreground">Tu Puntuación Final</p>
            <p className="text-5xl font-bold text-primary">{currentUser.score}</p>
            <p className="font-semibold">EDSACoins</p>
          </div>
          
           {trivia && triviaResults && (
             <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="item-1">
                  <AccordionTrigger className="text-base">Ver resumen de respuestas</AccordionTrigger>
                  <AccordionContent>
                    <ScrollArea className="h-60">
                      <div className="space-y-3 pr-4 text-left">
                        {trivia.questions.map((q, index) => {
                          const wasCorrect = triviaResults[q.id];
                          return (
                            <div key={q.id} className={cn("flex items-start justify-between rounded-md border p-3",
                                wasCorrect === true && "bg-green-100 dark:bg-green-900/30 border-green-200 dark:border-green-800",
                                wasCorrect === false && "bg-red-100 dark:bg-red-900/30 border-red-200 dark:border-red-800",
                            )}>
                              <p className={cn("flex-1 pr-4 text-sm",
                                wasCorrect === true && "text-green-800 dark:text-green-200",
                                wasCorrect === false && "text-red-800 dark:text-red-200",
                              )}>{index + 1}. {q.text}</p>
                              <div className="flex items-center gap-2 shrink-0">
                                {wasCorrect === true && (
                                    <>
                                        <span className="text-xs font-bold text-green-600">+10</span>
                                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                                    </>
                                )}
                                {wasCorrect === false && (
                                    <XCircle className="h-5 w-5 text-destructive" />
                                )}
                                {wasCorrect === undefined && (
                                    <XCircle className="h-5 w-5 text-muted-foreground" />
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </ScrollArea>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
           )}

        </CardContent>
        <CardFooter>
          <Button className="w-full" onClick={handleGoToDashboard}>
            <Home className="mr-2 h-4 w-4" />
            Volver al Panel
          </Button>
        </CardFooter>
      </Card>
    </main>
  );
}
