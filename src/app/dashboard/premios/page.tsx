'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Coins, ShoppingCart } from 'lucide-react';
import placeholderData from '@/lib/placeholder-images.json';
import { useGame } from '@/context/GameContext';


export default function PremiosPage() {
    const { player } = useGame();
    const prizes = placeholderData.placeholderImages.filter(p => p.type === 'prize');

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-bold font-headline">Catálogo de Premios</h1>
                <p className="text-muted-foreground">Usa tus EDSACoins para canjear increíbles premios.</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {prizes.map((prize) => (
                    <Card key={prize.id} className="flex flex-col">
                        <CardHeader>
                           <div className="relative aspect-square w-full overflow-hidden rounded-lg">
                                <Image
                                    src={prize.src}
                                    alt={prize.alt}
                                    fill
                                    className="object-cover"
                                    data-ai-hint={prize['data-ai-hint']}
                                />
                           </div>
                        </CardHeader>
                        <CardContent className="flex-grow">
                            <CardTitle>{prize.alt}</CardTitle>
                            <CardDescription>{prize.description}</CardDescription>
                        </CardContent>
                        <CardFooter className="flex flex-col items-start gap-4">
                            <div className="flex items-center gap-2 font-bold text-lg text-primary">
                                <Coins className="h-5 w-5" />
                                <span>{prize.cost}</span>
                            </div>
                            <Button className="w-full" disabled={!player || player.score < prize.cost}>
                                <ShoppingCart className="mr-2 h-4 w-4" />
                                {player && player.score < prize.cost ? 'EDSACoins insuficientes' : 'Canjear'}
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    )
}
