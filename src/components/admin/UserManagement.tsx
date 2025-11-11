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
import { UserPlus, Users, Hourglass, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const newUserSchema = z.object({
    username: z.string().min(1, { message: 'El nombre de usuario es requerido' }),
});

type NewUserFormValues = z.infer<typeof newUserSchema>;

export function UserManagement() {
  const { users, addUser, waitingUsers, deleteUser } = useGame();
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

  return (
    <div className="container mx-auto grid gap-8">
        <div className="grid md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Usuarios</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{users.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Usuarios en Sala de Espera</CardTitle>
              <Hourglass className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{waitingUsers.length}</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
            <Card>
                <CardHeader>
                    <CardTitle>Crear Nuevo Usuario</CardTitle>
                    <CardDescription>
                    Crea una nueva cuenta de usuario. La contraseña será '123' por defecto.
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
                    <CardTitle>Sala de Espera</CardTitle>
                    <CardDescription>Usuarios que han iniciado sesión y están esperando.</CardDescription>
                </CardHeader>
                <CardContent>
                     <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                <TableHead>Usuario</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {waitingUsers.length > 0 ? (
                                    waitingUsers.map((user) => (
                                        <TableRow key={user.username}>
                                            <TableCell className="font-medium">{user.username}</TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell className="h-24 text-center">Nadie en la sala de espera.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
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
                                <TableHead>Rol</TableHead>
                                <TableHead className="w-[100px] text-right">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {users.length > 0 ? (
                                users.map((user) => (
                                    <TableRow key={user.username}>
                                        <TableCell className="font-medium">{user.username}</TableCell>
                                        <TableCell>{user.role}</TableCell>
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
                                    <TableCell colSpan={3} className="h-24 text-center">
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
