import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { Suspense } from 'react';

export default function AdminPage() {
  return (
      <Suspense fallback={<div>Cargando...</div>}>
        <AdminDashboard />
      </Suspense>
  );
}
