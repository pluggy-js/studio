
'use client';

import { GameScreen } from '@/components/user/GameScreen';
import { Suspense } from 'react';

export default function GamePage() {
  return (
    <Suspense fallback={<div>Cargando juego...</div>}>
      <GameScreen />
    </Suspense>
  );
}
