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

const newUserSchema = z.object({
    username: z.string().min(1, { message: 'El nombre de usuario es requerido' }),
});

type NewUserFormValues = z.infer<typeof newUserSchema>;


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
  const { users, addUser, deleteUser, setUsers } = useGame();
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<NewUserFormValues>({
    resolver: zodResolver(newUserSchema),
  });

  const handleAddUser = (data: NewUserFormValues) => {
    setError(null);
    
    // addUser will now be responsible for checking existence and updating state.
    const success = addUser({
      username: data.username,
      password: "123",
      role: "user",
      score: 0,
    });

    // The logic inside context's addUser is a bit tricky with react state updates.
    // A better approach is to check for existence before calling setUsers.
    // Let's adjust based on the current context implementation.
    
    if (users.some(u => u.username === data.username)) {
         setError(`El usuario '${data.username}' ya existe.`);
    } else {
        setUsers(prev => [...prev, {
            username: data.username,
            password: "123",
            role: "user",
            score: 0,
        }])
        reset();
    }
  };

  const handleDeleteUser = (username: string) => {
    if (window.confirm(`¿Estás seguro que deseas eliminar al usuario '${username}'?`)) {
        deleteUser(username);
    }
  }

  return (
    <div className="container mx-auto grid gap-8">
        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Usuarios</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.filter(u => u.role === 'user').length}</div>
            </CardContent>
          </Card>
        </div>

        <Card>
            <CardHeader>
                <CardTitle>Crear Nuevo Usuario</CardTitle>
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
                <CardTitle>Todos los Usuarios</CardTitle>
                <CardDescription>Lista de todos los usuarios registrados en el sistema.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Usuario</TableHead>
                                <TableHead>EDSACoins</TableHead>
                                <TableHead>Rol</TableHead>
                                <TableHead className="w-[250px]">Añadir EDSACoins</TableHead>
                                <TableHead className="w-[100px] text-right">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.length > 0 ? (
                                users.filter(user => user.role === 'user').map((user) => (
                                    <TableRow key={user.username}>
                                        <TableCell className="font-medium">{user.username}</TableCell>
                                        <TableCell>{user.score}</TableCell>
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
                                    <TableCell colSpan={5} className="h-24 text-center">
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
