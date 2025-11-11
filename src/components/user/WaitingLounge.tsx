"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGame } from "@/context/GameContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { Logo } from "@/components/Logo";

export function WaitingLounge() {
  const { gameState, waitingUsers } = useGame();
  const router = useRouter();

  useEffect(() => {
    if (gameState === 'started') {
      alert("¡El juego ha comenzado!");
      // In a future step, this would redirect to the game page:
      // router.push('/game');
    }
  }, [gameState, router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900">
      <Card className="w-full max-w-md text-center shadow-lg">
        <CardHeader>
          <div className="mx-auto mb-4">
            <Logo />
          </div>
          <CardTitle className="text-3xl font-headline text-primary">¡Bienvenido a EDSAFEST Trivia!</CardTitle>
          <CardDescription className="text-lg">Por favor, espera un momento.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="h-12 w-12 animate-spin text-accent" />
            <p className="text-muted-foreground">
              El administrador iniciará el juego en breve. ¡Prepárate para la diversión!
            </p>
            <p className="text-sm text-muted-foreground">
              Jugadores en la sala: {waitingUsers.length}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
