
'use client';

import { useGame } from '@/context/GameContext';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useMemo } from 'react';
import { User, Ticket } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AdminRafflePage() {
  const { users, raffleEnabled, setRaffleEnabled } = useGame();

  const activeUsers = useMemo(() => {
    return users.filter(user => user.role === 'user' && user.lastLogin !== null);
  }, [users]);

  const activeUsersCount = activeUsers.length;

  const raffleSelections = useMemo(() => {
    const selections = new Map<number, string>();
    users.forEach(user => {
      if (user.raffleNumber) {
        selections.set(user.raffleNumber, user.username);
      }
    });
    return selections;
  }, [users]);


  return (
    <div className="grid gap-8">
        <div className="mb-6">
            <h1 className="text-3xl font-bold font-headline flex items-center gap-3"><Ticket/> Gestión del Sorteo</h1>
            <p className="text-muted-foreground">
                Activa el sorteo y visualiza los participantes.
            </p>
        </div>

      <Card>
        <CardHeader>
          <CardTitle>Control del Sorteo</CardTitle>
          <CardDescription>
            Usa el interruptor para iniciar o detener el sorteo para todos los usuarios.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-2">
            <Switch
              id="raffle-switch"
              checked={raffleEnabled}
              onCheckedChange={setRaffleEnabled}
            />
            <Label htmlFor="raffle-switch" className="text-base">
              {raffleEnabled ? 'Sorteo Activo' : 'Sorteo Inactivo'}
            </Label>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle>Participantes del Sorteo</CardTitle>
          <CardDescription>
            Se han generado {activeUsersCount} casilleros, uno por cada usuario activo.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 gap-4">
                {Array.from({ length: activeUsersCount }, (_, i) => i + 1).map(num => {
                    const userName = raffleSelections.get(num);
                    return (
                      <div
                          key={num}
                          className={cn(
                            "flex flex-col items-center justify-center aspect-square border rounded-lg bg-secondary/50 p-2 text-center",
                            userName && "border-green-500 border-2"
                          )}
                      >
                          <span className="text-lg font-bold">{num}</span>
                          {userName ? (
                              <span className="text-xs font-semibold text-primary truncate">{userName}</span>
                          ) : (
                              <User className="h-4 w-4 text-muted-foreground"/>
                          )}
                      </div>
                    );
                })}
            </div>
            {activeUsersCount === 0 && (
                <p className="text-center text-muted-foreground py-8">
                    No hay usuarios activos para mostrar en el sorteo.
                </p>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
