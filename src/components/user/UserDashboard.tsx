
"use client";

import { useGame } from "@/context/GameContext";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Gamepad2, Medal, Play } from "lucide-react";
import { Logo } from "@/components/Logo";

export function UserDashboard() {
  const { player, trivias, activeTriviaIds, setCurrentQuestionIndex } = useGame();
  const router = useRouter();

  if (!player) {
    // Should not happen if redirected correctly, but as a safeguard
    if (typeof window !== 'undefined') {
        router.replace('/');
    }
    return <div className="flex min-h-screen items-center justify-center">Redirigiendo al inicio...</div>;
  }
  
  const handlePlay = (triviaId: string) => {
    setCurrentQuestionIndex(0); // Reset question index before starting a new trivia
    router.push(`/game?user=${player.username}&triviaId=${triviaId}`);
  };

  const activeTrivias = trivias.filter(t => activeTriviaIds.includes(t.id));

  return (
    <div className="flex min-h-screen flex-col items-center bg-gray-100 p-4 dark:bg-gray-900">
        <header className="w-full max-w-4xl mx-auto mb-8">
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                        <CardTitle className="text-2xl font-headline">¡Bienvenido, {player.username}!</CardTitle>
                        <CardDescription>Listo para un nuevo desafío?</CardDescription>
                    </div>
                    <div className="text-right">
                        <div className="flex items-center gap-2 text-lg font-bold">
                            <Medal className="h-6 w-6 text-yellow-500" />
                            <span>{player.score}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">EDSACoins</p>
                    </div>
                </CardHeader>
            </Card>
        </header>

        <main className="w-full max-w-4xl mx-auto">
            <div className="mb-6">
                <h2 className="text-2xl font-bold font-headline flex items-center gap-2"><Gamepad2/>Juegos Disponibles</h2>
                <p className="text-muted-foreground">Selecciona una trivia para empezar a jugar.</p>
            </div>
            
            {activeTrivias.length > 0 ? (
                 activeTrivias.map(trivia => (
                    <Card key={trivia.id} className="mb-6 bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800">
                        <CardHeader>
                            <CardTitle>{trivia.name}</CardTitle>
                            <CardDescription>{trivia.questions.length} preguntas</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm font-bold text-green-600 dark:text-green-400">¡Esta trivia está activa ahora mismo!</p>
                        </CardContent>
                        <CardFooter>
                             <Button onClick={() => handlePlay(trivia.id)} className="w-full md:w-auto">
                                <Play className="mr-2 h-4 w-4" />
                                Jugar Trivia
                            </Button>
                        </CardFooter>
                    </Card>
                 ))
            ) : (
                <div className="text-center py-12 px-6 bg-card rounded-lg shadow-sm">
                    <Logo/>
                    <p className="mt-4 text-muted-foreground">El administrador no ha activado ninguna trivia en este momento. Vuelve a intentarlo más tarde.</p>
                </div>
            )}
        </main>
    </div>
  );
}
