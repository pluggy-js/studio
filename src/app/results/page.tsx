import { ResultsScreen } from '@/components/user/ResultsScreen';
import { Suspense } from 'react';

export default function ResultsPage() {
  return (
    <Suspense fallback={<div>Generando resultados...</div>}>
      <ResultsScreen />
    </Suspense>
  );
}
