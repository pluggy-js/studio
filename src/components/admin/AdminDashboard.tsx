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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { QuestionForm } from "./QuestionForm";
import type { Question } from "@/lib/types";
import { useGame } from "@/context/GameContext";
import { Edit, FilePlus, Play, Trash2, Hourglass } from "lucide-react";
import { Logo } from "@/components/Logo";

export function AdminDashboard() {
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { 
    gameState, setGameState, 
    questions, setQuestions,
    waitingUsers, setPlayers
  } = useGame();

  const handleAddQuestion = () => {
    setEditingQuestion(null);
    setIsFormOpen(true);
  };

  const handleEditQuestion = (question: Question) => {
    setEditingQuestion(question);
    setIsFormOpen(true);
  };

  const handleDeleteQuestion = (id: string) => {
    setQuestions(questions.filter((q) => q.id !== id));
  };

  const handleSaveQuestion = (question: Question) => {
    if (editingQuestion) {
      setQuestions(questions.map((q) => (q.id === question.id ? question : q)));
    } else {
      setQuestions([...questions, { ...question, id: Date.now().toString() }]);
    }
    setIsFormOpen(false);
  };

  const handleStartGame = () => {
    if (gameState === 'waiting' && waitingUsers.length > 0) {
      const gamePlayers = waitingUsers.map(user => ({ username: user.username, score: 0 }));
      setPlayers(gamePlayers);
      setGameState('started');
      alert("¡El juego ha comenzado para todos los usuarios!");
    }
  };

  const getStartButtonText = () => {
    if (gameState !== 'waiting') {
      return "Juego en curso";
    }
    if (waitingUsers.length === 0) {
      return "Esperando jugadores...";
    }
    return "Iniciar Evento";
  };
  
  const isStartButtonDisabled = gameState !== 'waiting' || waitingUsers.length === 0;

  return (
    <div className="container mx-auto">
      <header className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Logo />
          <h1 className="text-4xl font-headline font-bold text-primary">
            Panel de Administrador
          </h1>
        </div>
        <Card className="bg-primary text-primary-foreground">
          <CardHeader className="p-4">
            <div className="flex items-center gap-4">
              <Button onClick={handleStartGame} disabled={isStartButtonDisabled} variant="secondary">
                <Play className="mr-2 h-5 w-5" />
                {getStartButtonText()}
              </Button>
            </div>
          </CardHeader>
        </Card>
      </header>

      <div className="grid gap-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Gestión de Preguntas</CardTitle>
              <CardDescription>
                Añade, edita o elimina las preguntas para el trivia.
              </CardDescription>
            </div>
            <Button onClick={handleAddQuestion}>
              <FilePlus className="mr-2 h-4 w-4" />
              Añadir Pregunta
            </Button>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Pregunta</TableHead>
                    <TableHead className="w-[150px]">Temporizador</TableHead>
                    <TableHead className="w-[150px] text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {questions.length > 0 ? (
                    questions.map((q) => (
                      <TableRow key={q.id}>
                        <TableCell className="font-medium">{q.text}</TableCell>
                        <TableCell>{q.timer} seg</TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEditQuestion(q)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleDeleteQuestion(q.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center h-24">
                        No hay preguntas. ¡Añade una para empezar!
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Hourglass className="h-5 w-5" />
              Sala de Espera
            </CardTitle>
            <CardDescription>
              Usuarios que han iniciado sesión y están esperando a que comience el juego.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nombre de Usuario</TableHead>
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
                      <TableCell className="text-center h-24 text-muted-foreground">
                        No hay nadie en la sala de espera.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>


      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editingQuestion ? "Editar Pregunta" : "Añadir Nueva Pregunta"}
            </DialogTitle>
          </DialogHeader>
          <QuestionForm
            question={editingQuestion}
            onSave={handleSaveQuestion}
            onCancel={() => setIsFormOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}