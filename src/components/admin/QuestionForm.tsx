

"use client";

import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Question } from "@/lib/types";
import { PlusCircle, Trash2, Image as ImageIcon } from "lucide-react";
import Image from "next/image";

const questionSchema = z.object({
  id: z.string().optional(),
  text: z.string().min(10, "La pregunta debe tener al menos 10 caracteres."),
  src: z.string().optional().or(z.literal('')),
  options: z.array(z.string().min(1, "La opción no puede estar vacía.")).min(2, "Debe haber al menos 2 opciones.").max(4, "No puede haber más de 4 opciones."),
  correctAnswer: z.string().min(1, "Debes seleccionar una respuesta correcta."),
  timer: z.coerce.number().min(5, "El tiempo mínimo es 5 segundos.").max(120, "El tiempo máximo es 120 segundos."),
  points: z.coerce.number().gt(0, "Los puntos deben ser mayores que 0."),
});

type QuestionFormValues = z.infer<typeof questionSchema>;

interface QuestionFormProps {
  question: Question | null;
  onSave: (data: Question) => void;
  onCancel: () => void;
}

const MAX_FILE_SIZE = 4 * 1024 * 1024; // 4MB
const MAX_DIMENSION = 1280; // Max width/height of 1280px

// Función para comprimir y redimensionar la imagen
const compressImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = document.createElement('img');
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;

        if (width > height) {
          if (width > MAX_DIMENSION) {
            height *= MAX_DIMENSION / width;
            width = MAX_DIMENSION;
          }
        } else {
          if (height > MAX_DIMENSION) {
            width *= MAX_DIMENSION / height;
            height = MAX_DIMENSION;
          }
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          return reject(new Error('No se pudo obtener el contexto del canvas.'));
        }
        ctx.drawImage(img, 0, 0, width, height);

        // Comprimir a JPEG con calidad 0.8
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        resolve(dataUrl);
      };
      img.onerror = (error) => reject(error);
    };
    reader.onerror = (error) => reject(error);
  });
};


export function QuestionForm({ question, onSave, onCancel }: QuestionFormProps) {
  
  const defaultValues: Partial<QuestionFormValues> = question
    ? { ...question, options: question.options.slice(0, 4), src: question.src || '' }
    : {
        text: "",
        src: "",
        options: ["", ""],
        correctAnswer: "",
        timer: 30,
        points: 10,
      };

  const form = useForm<QuestionFormValues>({
    resolver: zodResolver(questionSchema),
    defaultValues,
    mode: "onChange",
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "options",
  });

  const watchedOptions = form.watch("options");
  const watchedImageSrc = form.watch("src");
  
  async function onSubmit(data: QuestionFormValues) {
    onSave({
      id: question?.id || `q-${Date.now()}`,
      text: data.text,
      options: data.options,
      correctAnswer: data.correctAnswer,
      timer: data.timer,
      points: data.points,
      src: data.src,
    });
}

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      form.setValue('src', '', { shouldValidate: true });
      return;
    }

    if (file.size > MAX_FILE_SIZE * 2) { // Permitir un tamaño original mayor antes de comprimir
        form.setError("src", { message: "La imagen es demasiado grande (máx 8MB)." });
        return;
    }
    
    form.clearErrors("src");

    try {
        const compressedDataUrl = await compressImage(file);
        form.setValue("src", compressedDataUrl, { shouldValidate: true });
    } catch (error) {
        console.error("Error al comprimir la imagen:", error);
        form.setError("src", { message: "No se pudo procesar la imagen." });
    }
  };


  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="text"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Texto de la Pregunta</FormLabel>
              <FormControl>
                <Textarea placeholder="Ej: ¿Cuál es el producto estrella de la compañía?" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="src"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Imagen (Opcional)</FormLabel>
              <FormControl>
                <div>
                   <Input 
                      type="file" 
                      id="image-upload" 
                      className="hidden" 
                      accept="image/png, image/jpeg, image/gif"
                      onChange={handleFileChange}
                    />
                   <label 
                      htmlFor="image-upload"
                      className="cursor-pointer inline-flex items-center gap-2"
                    >
                      <Button type="button" variant="outline" asChild>
                          <span>
                            <ImageIcon className="mr-2"/>
                            {watchedImageSrc ? 'Cambiar Imagen' : 'Subir Imagen'}
                          </span>
                      </Button>
                   </label>
                </div>
              </FormControl>
               {watchedImageSrc && (
                 <div className="mt-4 relative w-full h-48 border rounded-lg overflow-hidden">
                    <Image src={watchedImageSrc} alt="Vista previa" fill className="object-contain"/>
                     <Button 
                       type="button"
                       variant="destructive"
                       size="icon"
                       className="absolute top-2 right-2 h-6 w-6"
                       onClick={() => form.setValue('src', '', { shouldValidate: true })}
                     >
                       <Trash2 className="h-4 w-4"/>
                     </Button>
                 </div>
               )}
              <FormDescription>La imagen se comprimirá automáticamente.</FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />


        <div>
          <FormLabel>Opciones de Respuesta</FormLabel>
          <div className="space-y-2 mt-2">
            {fields.map((field, index) => (
              <FormField
                key={field.id}
                control={form.control}
                name={`options.${index}`}
                render={({ field }) => (
                  <FormItem>
                    <div className="flex items-center gap-2">
                      <FormControl>
                        <Input placeholder={`Opción ${index + 1}`} {...field} />
                      </FormControl>
                      {fields.length > 2 && (
                        <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </div>
                     <FormMessage />
                  </FormItem>
                )}
              />
            ))}
          </div>
          {fields.length < 4 && (
             <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-2"
                onClick={() => append("")}
              >
                <PlusCircle className="mr-2 h-4 w-4" />
                Añadir Opción
            </Button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
            <FormField
            control={form.control}
            name="correctAnswer"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Respuesta Correcta</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value} value={field.value}>
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Selecciona la respuesta correcta" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                    {watchedOptions?.map((option, index) => (
                        option.trim() && <SelectItem key={index} value={option}>{option}</SelectItem>
                    ))}
                    </SelectContent>
                </Select>
                <FormMessage />
                </FormItem>
            )}
            />

            <FormField
            control={form.control}
            name="timer"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Temporizador (segundos)</FormLabel>
                <FormControl>
                    <Input type="number" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
        </div>
        
        <FormField
            control={form.control}
            name="points"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Puntos por Respuesta Correcta</FormLabel>
                <FormControl>
                    <Input type="number" {...field} />
                </FormControl>
                <FormDescription>Debe ser un número mayor a 0.</FormDescription>
                <FormMessage />
                </FormItem>
            )}
        />


        <div className="flex justify-end gap-2 pt-4">
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? "Guardando..." : "Guardar Pregunta"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
