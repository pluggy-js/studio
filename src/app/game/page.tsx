
"use client";

import { useGame } from "@/context/GameContext";
import { useEffect, useState, useMemo, useRef }
from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { CheckCircle2, XCircle } from "lucide-react";
import Image from 'next/image';

export default function GamePage() {
  const {
    trivias,
    users,
    currentQuestionIndex,
    setCurrentQuestionIndex,
    submitAnswer,
    player,
  } = useGame();
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const triviaId = searchParams.get('triviaId');

  const currentUser = useMemo(() => {
    if (!player) return null;
    return users.find(u => u.username === player.username);
  }, [users, player]);

  // If there's no player, redirect to login
  useEffect(() => {
    if (!player) {
      router.replace('/');
    }
  }, [player, router]);
  
  useEffect(() => {
    if (currentUser && triviaId && currentUser.completedTrivias?.includes(triviaId)) {
        // If trivia is already completed, redirect to results page.
        router.replace(`/results?triviaId=${triviaId}`);
    }
  }, [currentUser, triviaId, router]);


  const [timeLeft, setTimeLeft] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  const activeTrivia = useMemo(() => trivias.find(t => t.id === triviaId), [trivias, triviaId]);
  const currentQuestion = useMemo(() => activeTrivia?.questions[currentQuestionIndex], [activeTrivia, currentQuestionIndex]);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!triviaId || !activeTrivia) {
      // Redirect if trivia is not found, but only on client side after mount
      if (typeof window !== 'undefined') {
        router.push('/dashboard');
      }
    }
  }, [triviaId, activeTrivia, router]);
  
  const goToNextQuestion = () => {
    if (activeTrivia && player && triviaId && currentQuestionIndex >= activeTrivia.questions.length - 1) {
      router.push(`/results?triviaId=${triviaId}`);
    } else {
      setCurrentQuestionIndex(prevIndex => prevIndex + 1);
    }
  };

  const handleTimeUp = () => {
    if (isAnswered) return;
    
    setIsAnswered(true); // Mark as answered to show feedback
    if(player && triviaId && currentQuestion) {
      submitAnswer(player.username, triviaId, currentQuestion.id, null);
    }
    setTimeout(goToNextQuestion, 2000); // Wait 2s before next question
  };

  useEffect(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    if (!currentQuestion) return;

    setTimeLeft(currentQuestion.timer);
    setSelectedAnswer(null);
    setIsAnswered(false); // Reset answer state for new question

    timerRef.current = setInterval(() => {
      setTimeLeft(prevTime => {
        if (prevTime <= 1) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
          }
          handleTimeUp();
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentQuestion]);


  const handleAnswerClick = (option: string) => {
    if (isAnswered || !player || !triviaId || !currentQuestion) return;

    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    setIsAnswered(true);
    setSelectedAnswer(option);
    submitAnswer(player.username, triviaId, currentQuestion.id, option); 

    setTimeout(goToNextQuestion, 2000); // Wait 2s before showing next question
  };

  const getButtonVariant = (option: string) => {
    if (!isAnswered || !currentQuestion) return "outline";
    
    const isCorrect = option === currentQuestion.correctAnswer;
    const isSelected = option === selectedAnswer;

    if (isSelected) {
      return isCorrect ? "default" : "destructive";
    }
    
    if(selectedAnswer !== currentQuestion.correctAnswer && isCorrect) {
        return "outline";
    }

    return "outline";
  };
  
  if (!currentQuestion || !player || !currentUser || currentUser.completedTrivias?.includes(triviaId || '')) {
    return <div className="flex min-h-screen items-center justify-center">Cargando trivia...</div>;
  }
  
  const questions = activeTrivia?.questions || [];
  const progressPercentage = (timeLeft / currentQuestion.timer) * 100;

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <CardHeader>
           <p className="text-sm text-center text-muted-foreground font-bold mb-2">{activeTrivia?.name}</p>
          <div className="mb-4">
            <p className="text-sm text-muted-foreground">Pregunta {currentQuestionIndex + 1} de {questions.length}</p>
            <Progress value={progressPercentage} className="w-full mt-2" />
            <p className="text-center font-bold text-lg mt-2">{timeLeft}s</p>
          </div>
          {currentQuestion.imageUrl && (
            <div className="relative w-full h-64 mb-4 rounded-lg overflow-hidden">
                <Image 
                    src={currentQuestion.imageUrl}
                    alt={`Imagen para la pregunta: ${currentQuestion.text}`}
                    fill
                    className="object-contain"
                />
            </div>
           )}
          <CardTitle className="text-2xl md:text-3xl text-center font-headline">
            {currentQuestion.text}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentQuestion.options.map((option, index) => (
              <Button
                key={index}
                variant={getButtonVariant(option)}
                className="h-auto min-h-[4rem] whitespace-normal text-lg justify-start p-4"
                onClick={() => handleAnswerClick(option)}
                disabled={isAnswered}
              >
                {option}
              </Button>
            ))}
          </div>
            {isAnswered && (
                <div className="mt-6">
                {selectedAnswer === currentQuestion.correctAnswer ? (
                    <Alert>
                        <CheckCircle2 className="h-4 w-4" />
                        <AlertTitle>¡Correcto!</AlertTitle>
                        <AlertDescription>
                            Ganaste {currentQuestion.points} EDSACoins.
                        </AlertDescription>
                    </Alert>
                ) : (
                    <Alert variant="destructive">
                        <XCircle className="h-4 w-4" />
                        <AlertTitle>¡Incorrecto!</AlertTitle>
                         <AlertDescription>
                            La respuesta es incorrecta.
                        </AlertDescription>
                    </Alert>
                )}
                </div>
            )}
        </CardContent>
      </div>
    </main>
  );
}
