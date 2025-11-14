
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
import { PartyPopper } from 'lucide-react';
import { useState, useMemo } from 'react';
import { RaffleTicketIcon } from '@/components/Logo';


export default function RafflePage() {
  const { raffleEnabled, users, player, selectRaffleNumber } = useGame();
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null);

  const activeUsersCount = useMemo(() => {
    return users.filter(user => user.role === 'user' && user.lastLogin !== null).length;
  }, [users]);
  
  const takenNumbers = useMemo(() => {
    return users.map(u => u.raffleNumber).filter((n): n is number => n !== null);
  }, [users]);

  const handleSelectNumber = (num: number) => {
    if (takenNumbers.includes(num)) return;
    setSelectedNumber(num === selectedNumber ? null : num);
  }
  
  const handleConfirmNumber = () => {
    if (!selectedNumber || !player) return;
    
    const success = selectRaffleNumber(player.username, selectedNumber);
    if (!success) {
      alert("Este número acaba de ser tomado. Por favor, elige otro.");
      // The context will update the `takenNumbers`, re-rendering the component
    }
  }

  const isPlayerNumberValid = player?.raffleNumber && player.raffleNumber <= activeUsersCount;
  
  if (isPlayerNumberValid) {
    return (
       <div>
        <div className="mb-6">
            <h1 className="text-3xl font-bold font-headline">Sorteo Especial</h1>
        </div>
        <Card className="text-center">
            <CardHeader>
                <PartyPopper className="mx-auto h-16 w-16 text-primary"/>
                <CardTitle className="text-2xl mt-4">¡Ya estás participando!</CardTitle>
                <CardDescription>
                   Ya elegiste tu número para el sorteo. ¡Mucha suerte!
                </CardDescription>
            </CardHeader>
            <CardContent>
                <RaffleTicketIcon className="h-12 w-12 mx-auto text-primary" />
                <p className="text-6xl font-bold text-primary mt-2">#{String(player.raffleNumber).padStart(3, '0')}</p>
            </CardContent>
        </Card>
      </div>
    )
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
            <CardTitle>¡Atentos!</CardTitle>
            <CardDescription>
                El sorteo aún no se ha abierto, pero pronto vendrán grandes premios.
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
                    {Array.from({ length: activeUsersCount }, (_, i) => i + 1).map(num => {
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
                 {activeUsersCount === 0 && (
                    <p className="text-center text-muted-foreground py-8">
                        No hay usuarios activos para mostrar en el sorteo.
                    </p>
                )}
            </CardContent>
            <CardContent>
                <Button className="w-full" disabled={!selectedNumber} onClick={handleConfirmNumber}>
                    <RaffleTicketIcon className="mr-2 h-4 w-4" />
                    {selectedNumber ? `Confirmar número ${selectedNumber}` : 'Elige un número'}
                </Button>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
