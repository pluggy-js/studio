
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
import { useMemo, useState } from 'react';
import { User, AlertTriangle, BadgePercent } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { RaffleTicketIcon } from '@/components/Logo';

function RaffleAdminActions() {
    const { resetRaffle, removeRaffleNumberByNumber } = useGame();
    const [numberToFree, setNumberToFree] = useState('');
    const [isFreeNumberDialogOpen, setIsFreeNumberDialogOpen] = useState(false);

    const handleResetRaffle = () => {
        resetRaffle();
    };
    
    const handleFreeNumber = () => {
        const num = parseInt(numberToFree, 10);
        if (!isNaN(num) && num > 0) {
            removeRaffleNumberByNumber(num);
        }
        setIsFreeNumberDialogOpen(false);
        setNumberToFree('');
    };


    return (
        <Card>
            <CardHeader>
                <CardTitle>Acciones de Administrador</CardTitle>
                <CardDescription>
                    Herramientas para gestionar el estado del sorteo.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col sm:flex-row gap-4">
                {/* Dialogo para liberar un número */}
                <AlertDialog open={isFreeNumberDialogOpen} onOpenChange={setIsFreeNumberDialogOpen}>
                    <AlertDialogTrigger asChild>
                        <Button variant="outline"><BadgePercent className="mr-2"/>Liberar un Número</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Liberar Número de Sorteo</AlertDialogTitle>
                            <AlertDialogDescription>
                                Escribe el número del casillero que quieres dejar disponible nuevamente. El usuario asociado perderá su selección.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <div className="py-4">
                             <Label htmlFor="number-to-free" className="sr-only">
                                Número a liberar
                            </Label>
                            <Input
                                id="number-to-free"
                                type="number"
                                placeholder="Ej: 42"
                                value={numberToFree}
                                onChange={(e) => setNumberToFree(e.target.value)}
                            />
                        </div>
                        <AlertDialogFooter>
                           <AlertDialogCancel onClick={() => setNumberToFree('')}>Cancelar</AlertDialogCancel>
                           <AlertDialogAction onClick={handleFreeNumber} disabled={!numberToFree}>
                             Liberar Número
                           </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                {/* Dialogo para reiniciar el sorteo */}
                <AlertDialog>
                    <AlertDialogTrigger asChild>
                        <Button variant="destructive">Reiniciar Sorteo</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle className="flex items-center gap-2">
                                <AlertTriangle />
                                ¿Estás seguro?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                                Esta acción es irreversible. Se eliminarán todos los números de sorteo
                                asignados a los usuarios. Deberán volver a elegir su número.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                           <AlertDialogCancel>Cancelar</AlertDialogCancel>
                           <AlertDialogAction onClick={handleResetRaffle}>
                             Sí, reiniciar sorteo
                           </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </CardContent>
        </Card>
    );
}

export default function AdminRafflePage() {
  const { users, raffleEnabled, setRaffleEnabled } = useGame();

  const activeUsers = useMemo(() => {
    return users.filter(user => user.role === 'user' && user.lastLogin !== null);
  }, [users]);

  const activeUsersCount = activeUsers.length;

  const raffleSelections = useMemo(() => {
    const selections = new Map<number, string>();
    users.forEach(user => {
      if (user.raffleNumber !== null) {
        selections.set(user.raffleNumber, user.username);
      }
    });
    return selections;
  }, [users]);


  return (
    <div className="grid gap-8">
        <div className="mb-6">
            <h1 className="text-3xl font-bold font-headline flex items-center gap-3"><RaffleTicketIcon/> Gestión del Sorteo</h1>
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
      
      <RaffleAdminActions />
      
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
