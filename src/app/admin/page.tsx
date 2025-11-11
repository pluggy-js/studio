import { AdminDashboard } from '@/components/admin/AdminDashboard';
import { Suspense } from 'react';

export default function AdminPage() {
  return (
    <main className="min-h-screen p-4 sm:p-6 md:p-8">
      <Suspense fallback={<div>Cargando...</div>}>
        <AdminDashboard />
      </Suspense>
    </main>
  );
}
