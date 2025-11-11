'use client';

import { useGame } from '@/context/GameContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, Home } from 'lucide-react';
import { generateUniqueQRCode } from '@/ai/flows/generate-unique-qr-codes';
import Image from 'next/image';
import { Skeleton } from '../ui/skeleton';

export function ResultsScreen() {
  const { player, setCurrentQuestionIndex } = useGame();
  const router = useRouter();
  const [qrCodeUri, setQrCodeUri] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (player) {
      setIsLoading(true);
      generateUniqueQRCode({
        userId: player.username,
        score: player.score,
      })
        .then(response => {
          setQrCodeUri(response.qrCodeDataUri);
        })
        .catch(error => {
          console.error('Error generating QR code:', error);
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [player]);

  const handleGoToDashboard = () => {
    setCurrentQuestionIndex(0); // Reset for next game
    router.push('/dashboard');
  };

  if (!player) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>No hay información del jugador. Volviendo al inicio...</p>
        {useEffect(() => {
          router.replace('/');
        }, [router])}
      </div>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-gray-100 p-4 dark:bg-gray-900">
      <Card className="w-full max-w-md text-center">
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
            <p className="text-5xl font-bold text-primary">{player.score}</p>
            <p className="font-semibold">EDSACoins</p>
          </div>
          <div className="flex flex-col items-center justify-center space-y-2">
            <p className="text-sm text-muted-foreground">
              ¡Escanea este código para canjear tus puntos!
            </p>
            {isLoading ? (
              <Skeleton className="h-48 w-48" />
            ) : qrCodeUri ? (
              <Image
                src={qrCodeUri}
                alt="QR Code de resultados"
                width={192}
                height={192}
                className="rounded-lg"
              />
            ) : (
              <p className="text-destructive">No se pudo generar el código QR.</p>
            )}
          </div>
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
