"use client";

import { useRouter } from "next/navigation";
import { useGame } from "@/context/GameContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldX, Play } from "lucide-react";
import { Logo } from "@/components/Logo";

export function WaitingLounge() {
  const { activeTriviaId, player } = useGame();
  const router = useRouter();

  const isGameEnabled = activeTriviaId !== null;

  const handlePlay = () => {
    if (isGameEnabled && player) {
      router.push(`/game?user=${player.username}`);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 dark:bg-gray-900">
      <Card className="w-full max-w-md text-center shadow-lg">
        <CardHeader>
          <div className="mx-auto mb-4">
            <Logo />
          </div>
          <CardTitle className="text-3xl font-headline text-primary">¡Bienvenido a EDSAFEST Trivia!</CardTitle>
          <CardDescription className="text-lg">
            {isGameEnabled ? "¡Hay una trivia lista para jugar!" : "Ninguna trivia está activa."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center gap-6">
            {isGameEnabled ? (
              <>
                <p className="text-muted-foreground">
                  Presiona el botón para comenzar a responder las preguntas. ¡Mucha suerte!
                </p>
                <Button onClick={handlePlay} size="lg" disabled={!player}>
                  <Play className="mr-2 h-5 w-5" />
                  Jugar Ahora
                </Button>
              </>
            ) : (
              <>
                <ShieldX className="h-12 w-12 text-destructive" />
                <p className="text-muted-foreground">
                  El administrador no ha activado ninguna trivia en este momento. Por favor, vuelve a intentarlo más tarde.
                </p>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
