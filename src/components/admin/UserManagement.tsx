
"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useGame } from "@/context/GameContext";
import { UserPlus, Users, Trash2, Coins } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { Separator } from "@/components/ui/separator";

const newUserSchema = z.object({
    username: z.string().min(1, { message: 'El nombre de usuario es requerido' }),
});

type NewUserFormValues = z.infer<typeof newUserSchema>;

const formatLastLogin = (date: string | null) => {
    if (!date) return 'Nunca';
    return formatDistanceToNow(new Date(date), { addSuffix: true, locale: es });
};

const AddCoinsForm = ({ username }: { username: string }) => {
    const { updateUserScore } = useGame();
    const [amount, setAmount] = useState(0);

    const handleAddCoins = (e: React.FormEvent) => {
        e.preventDefault();
        if (amount > 0) {
            updateUserScore(username, amount);
            setAmount(0);
        }
    };

    return (
        <form onSubmit={handleAddCoins} className="flex items-center gap-2">
            <Input
                type="number"
                value={amount || ''}
                onChange={(e) => setAmount(parseInt(e.target.value, 10))}
                className="h-8 w-24"
                placeholder="Puntos"
            />
            <Button type="submit" size="sm" className="h-8">
                <Coins className="mr-1 h-4 w-4" />
                Añadir
            </Button>
        </form>
    );
};


export function UserManagement() {
  const { users, addUser, deleteUser } = useGame();
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<NewUserFormValues>({
    resolver: zodResolver(newUserSchema),
  });

  const handleAddUser = (data: NewUserFormValues) => {
    setError(null);
    const success = addUser({
      username: data.username,
      password: "123",
      role: "user",
      score: 0,
      lastLogin: null
    });

    if (success) {
        reset();
    } else {
        setError(`El usuario '${data.username}' ya existe.`);
    }
  };

  const handleDeleteUser = (username: string) => {
    if (window.confirm(`¿Estás seguro que deseas eliminar al usuario '${username}'?`)) {
        deleteUser(username);
    }
  }
  
  const activeUsersCount = users.filter(user => user.lastLogin !== null).length;
  const userList = users.filter(user => user.role === 'user');

  return (
    <div className="container mx-auto grid gap-8">
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><UserPlus/>Crear Nuevo Usuario</CardTitle>
                <CardDescription>
                Crea una nueva cuenta de usuario. La contraseña será '123' por defecto y empezará con 0 EDSACoins.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit(handleAddUser)} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="username">Nombre de Usuario</Label>
                        <Input id="username" {...register('username')} placeholder="ej: laura"/>
                        {errors.username && <p className="text-sm text-destructive">{errors.username.message}</p>}
                        {error && <p className="text-sm text-destructive">{error}</p>}
                    </div>
                    <Button type="submit" disabled={isSubmitting}>
                        <UserPlus className="mr-2 h-4 w-4" />
                        {isSubmitting ? 'Creando...' : 'Crear Usuario'}
                    </Button>
                </form>
            </CardContent>
        </Card>
        
        <Card>
            <CardHeader>
                <div className="flex justify-between items-center">
                    <CardTitle className="flex items-center gap-2"><Users/> Todos los Usuarios</CardTitle>
                    <span className="text-sm text-muted-foreground font-medium">
                        {activeUsersCount} activos
                    </span>
                </div>
                <CardDescription>Lista de todos los usuarios registrados en el sistema ({userList.length} en total).</CardDescription>
            </CardHeader>
            <CardContent>
                {/* Mobile View */}
                <div className="md:hidden space-y-4">
                    {userList.length > 0 ? (
                        userList.map((user) => (
                            <Card key={user.username} className="p-4">
                                <div className="flex justify-between items-start">
                                    <p className="font-bold text-lg">{user.username}</p>
                                    {user.role !== 'admin' && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="text-destructive hover:text-destructive h-8 w-8 -mt-2 -mr-2"
                                            onClick={() => handleDeleteUser(user.username)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    )}
                                </div>
                                <Separator className="my-2" />
                                <div className="space-y-3 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">EDSACoins:</span>
                                        <span className="font-medium">{user.score}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Última Sesión:</span>
                                        <span className="font-medium">{formatLastLogin(user.lastLogin)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Rol:</span>
                                        <span className="font-medium">{user.role}</span>
                                    </div>
                                    <div className="flex flex-col items-start gap-2 pt-2">
                                        <span className="text-muted-foreground">Añadir EDSACoins:</span>
                                        <AddCoinsForm username={user.username} />
                                    </div>
                                </div>
                            </Card>
                        ))
                    ) : (
                         <p className="text-center text-muted-foreground py-8">No hay usuarios registrados.</p>
                    )}
                </div>

                {/* Desktop View */}
                <div className="hidden md:block rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Usuario</TableHead>
                                <TableHead>EDSACoins</TableHead>
                                <TableHead>Última Sesión</TableHead>
                                <TableHead>Rol</TableHead>
                                <TableHead className="w-[250px]">Añadir EDSACoins</TableHead>
                                <TableHead className="w-[100px] text-right">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {userList.length > 0 ? (
                                userList.map((user) => (
                                    <TableRow key={user.username}>
                                        <TableCell className="font-medium">{user.username}</TableCell>
                                        <TableCell>{user.score}</TableCell>
                                        <TableCell>{formatLastLogin(user.lastLogin)}</TableCell>
                                        <TableCell>{user.role}</TableCell>
                                        <TableCell>
                                            <AddCoinsForm username={user.username} />
                                        </TableCell>
                                        <TableCell className="text-right">
                                            {user.role !== 'admin' && (
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="text-destructive hover:text-destructive"
                                                    onClick={() => handleDeleteUser(user.username)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell colSpan={6} className="h-24 text-center">
                                        No hay usuarios registrados.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}
