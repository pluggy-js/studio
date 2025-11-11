'use client';

import { useGame } from '@/context/GameContext';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Ticket } from 'lucide-react';
import { useState } from 'react';

const TOTAL_NUMBERS = 100;

export default function RafflePage() {
  const { raffleEnabled, player } = useGame();
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null);

  // This would come from context/state in a real app
  const takenNumbers = [5, 23, 58, 77]; 

  const handleSelectNumber = (num: number) => {
    if (takenNumbers.includes(num)) return;
    setSelectedNumber(num === selectedNumber ? null : num);
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold font-headline">Sorteo Especial</h1>
        <p className="text-muted-foreground">
          Elige tu número de la suerte para participar en el sorteo final.
        </p>
      </div>

      {!raffleEnabled ? (
        <Card>
          <CardHeader>
            <CardTitle>Sorteo no disponible</CardTitle>
            <CardDescription>
              El sorteo aún no ha sido activado por el administrador.
              ¡Vuelve más tarde!
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <Card>
            <CardHeader>
                <CardTitle>Selecciona tu número</CardTitle>
                <CardDescription>
                    Los números en gris ya han sido elegidos. ¡Elige uno de los disponibles!
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-5 sm:grid-cols-10 md:grid-cols-10 lg:grid-cols-10 gap-2">
                    {Array.from({ length: TOTAL_NUMBERS }, (_, i) => i + 1).map(num => {
                        const isTaken = takenNumbers.includes(num);
                        const isSelected = selectedNumber === num;
                        return (
                            <Button
                                key={num}
                                variant={isSelected ? 'default' : isTaken ? 'secondary' : 'outline'}
                                disabled={isTaken}
                                onClick={() => handleSelectNumber(num)}
                                className="aspect-square h-auto w-auto text-base"
                            >
                                {num}
                            </Button>
                        )
                    })}
                </div>
            </CardContent>
            <CardContent>
                <Button className="w-full" disabled={!selectedNumber}>
                    <Ticket className="mr-2 h-4 w-4" />
                    {selectedNumber ? `Confirmar número ${selectedNumber}` : 'Elige un número'}
                </Button>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
