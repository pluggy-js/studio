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
import { Edit, FilePlus, Play, Trash2 } from "lucide-react";
import { Logo } from "@/components/Logo";

const initialQuestions: Question[] = [
  {
    id: "1",
    text: "¿Cuál es el valor principal de EDSA?",
    options: ["Innovación", "Integridad", "Colaboración", "Todas las anteriores"],
    correctAnswer: "Todas las anteriores",
    timer: 30,
  },
  {
    id: "2",
    text: "¿En qué año se fundó la empresa?",
    options: ["2005", "2010", "2015", "2020"],
    correctAnswer: "2010",
    timer: 20,
  },
];

export function AdminDashboard() {
  const [questions, setQuestions] = useState<Question[]>(initialQuestions);
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { gameState, setGameState } = useGame();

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
    if (gameState === 'waiting') {
      setGameState('started');
      alert("¡El juego ha comenzado para todos los usuarios!");
    }
  };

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
              <Button onClick={handleStartGame} disabled={gameState !== 'waiting'} variant="secondary">
                <Play className="mr-2 h-5 w-5" />
                {gameState === 'waiting' ? "Iniciar Evento" : "Juego en curso"}
              </Button>
            </div>
          </CardHeader>
        </Card>
      </header>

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
