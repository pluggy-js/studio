
import { PrizeManagement } from '@/components/admin/PrizeManagement';
import { Suspense } from 'react';

export default function PremiosPage() {
  return (
    <Suspense fallback={<div>Cargando gestión de premios...</div>}>
      <PrizeManagement />
    </Suspense>
  );
}
