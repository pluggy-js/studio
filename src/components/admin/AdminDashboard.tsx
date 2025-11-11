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
import { Edit, FilePlus, Play, Trash2, Power, PowerOff } from "lucide-react";
import { Logo } from "@/components/Logo";

export function AdminDashboard() {
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { 
    gameState, setGameState, 
    questions, setQuestions,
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

  const toggleGameState = () => {
    setGameState(prevState => prevState === 'waiting' ? 'started' : 'waiting');
  };

  const isGameEnabled = gameState === 'started';

  return (
    <div className="container mx-auto">
      <header className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Logo />
          <h1 className="text-4xl font-headline font-bold text-primary">
            Panel de Administrador
          </h1>
        </div>
      </header>

      <div className="grid gap-8">
        <Card>
            <CardHeader>
                <CardTitle>Control de la Trivia</CardTitle>
                <CardDescription>
                Habilita o deshabilita la trivia para los usuarios.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex items-center gap-4">
                    <Button onClick={toggleGameState} variant={isGameEnabled ? 'destructive' : 'default'}>
                        {isGameEnabled ? <PowerOff className="mr-2 h-4 w-4" /> : <Power className="mr-2 h-4 w-4" />}
                        {isGameEnabled ? 'Deshabilitar Trivia' : 'Habilitar Trivia'}
                    </Button>
                    <div className="flex items-center gap-2">
                        <div className={`h-3 w-3 rounded-full ${isGameEnabled ? 'bg-green-500' : 'bg-red-500'}`}></div>
                        <span className="text-sm font-medium">{isGameEnabled ? 'Habilitada' : 'Deshabilitada'}</span>
                    </div>
                </div>
            </CardContent>
        </Card>
        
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
