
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
  DialogDescription,
  DialogFooter,
  DialogClose
} from "@/components/ui/dialog";
import { useGame } from "@/context/GameContext";
import { Edit, FilePlus, Trash2, AlertTriangle, Gift, Coins } from "lucide-react";
import Image from "next/image";
import { PrizeForm } from "./PrizeForm";
import type { Prize } from "@/lib/types";

export function PrizeManagement() {
  const { prizes, setPrizes } = useGame();
  
  const [editingPrize, setEditingPrize] = useState<Prize | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [prizeToDelete, setPrizeToDelete] = useState<Prize | null>(null);

  const openNewPrizeForm = () => {
    setEditingPrize(null);
    setIsFormOpen(true);
  }

  const openEditPrizeForm = (prize: Prize) => {
    setEditingPrize(prize);
    setIsFormOpen(true);
  }

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingPrize(null);
  }
  
  const confirmDeletePrize = (prize: Prize) => {
    setPrizeToDelete(prize);
    setIsDeleteConfirmOpen(true);
  }

  const handleDeletePrize = () => {
    if (prizeToDelete) {
      setPrizes(prizes.filter((p) => p.id !== prizeToDelete.id));
    }
    setIsDeleteConfirmOpen(false);
    setPrizeToDelete(null);
  };
  
  const handleSavePrize = (prizeData: Prize) => {
    if (editingPrize) {
      // Edit existing prize
      setPrizes(prizes.map(p => p.id === prizeData.id ? prizeData : p));
    } else {
      // Add new prize
      setPrizes([...prizes, { ...prizeData, id: `prize-${Date.now()}` }]);
    }
    closeForm();
  };

  return (
    <div className="container mx-auto grid gap-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2"><Gift /> Gestión de Premios</CardTitle>
              <CardDescription>
                Añade, edita o elimina los premios del catálogo.
              </CardDescription>
            </div>
            <Button onClick={openNewPrizeForm}>
              <FilePlus className="mr-2 h-4 w-4" />
              Añadir Premio
            </Button>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[80px]">Imagen</TableHead>
                    <TableHead>Nombre</TableHead>
                    <TableHead>Descripción</TableHead>
                    <TableHead className="w-[120px]">Costo (EDSACoins)</TableHead>
                    <TableHead className="w-[150px] text-right">Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {prizes.length > 0 ? (
                    prizes.map((prize) => (
                      <TableRow key={prize.id}>
                        <TableCell>
                          <div className="relative h-12 w-12 rounded-md overflow-hidden">
                              <Image src={prize.src} alt={prize.alt} fill className="object-contain" />
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">{prize.alt}</TableCell>
                        <TableCell>{prize.description}</TableCell>
                        <TableCell>
                            <div className="flex items-center gap-1 font-semibold">
                                <Coins className="h-4 w-4 text-primary" />
                                {prize.cost}
                            </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditPrizeForm(prize)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:text-destructive"
                            onClick={() => confirmDeletePrize(prize)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center h-24">
                        No hay premios en el catálogo. ¡Añade uno para empezar!
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

      {/* Dialog for Deleting Prize */}
      <Dialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
          <DialogContent>
              <DialogHeader>
                  <DialogTitle className="flex items-center gap-2"><AlertTriangle className="text-destructive"/> ¿Estás seguro?</DialogTitle>
                  <DialogDescription>
                      Esta acción no se puede deshacer. Se eliminará permanentemente el premio
                      <span className="font-bold"> "{prizeToDelete?.alt}"</span>.
                  </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                  <DialogClose asChild>
                      <Button variant="outline">Cancelar</Button>
                  </DialogClose>
                  <Button variant="destructive" onClick={handleDeletePrize}>Sí, eliminar</Button>
              </DialogFooter>
          </DialogContent>
      </Dialog>


      {/* Dialog for Adding/Editing Prize */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {editingPrize ? "Editar Premio" : "Añadir Nuevo Premio"}
            </DialogTitle>
          </DialogHeader>
          <PrizeForm
            prize={editingPrize}
            onSave={handleSavePrize}
            onCancel={closeForm}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
