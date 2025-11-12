
'use client';

import { Logo } from '@/components/Logo';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { LayoutDashboard, Users, LogOut, Gamepad2, Gift, Ticket } from 'lucide-react';
import { cn } from '@/lib/utils';

const NavLink = ({ href, children }: { href: string, children: React.ReactNode }) => {
    const pathname = usePathname();
    const isActive = pathname === href;

    return (
        <Button asChild variant={isActive ? 'secondary' : 'ghost'} className="justify-start w-full">
            <Link href={href}>
                {children}
            </Link>
        </Button>
    );
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  const handleLogout = () => {
    router.push('/');
  };

  return (
    <div className="flex h-screen bg-background">
      <aside className="w-64 flex-shrink-0 border-r bg-background sticky top-0 h-screen">
        <div className="flex h-full flex-col">
          <div className="flex items-center gap-2 p-4 h-16 border-b">
            <Logo />
            <div className="flex flex-col">
              <h2 className="text-lg font-bold">EDSAFEST</h2>
              <p className="text-sm text-muted-foreground">Admin Panel</p>
            </div>
          </div>
          <nav className="flex-1 p-4 space-y-2">
            <NavLink href="/admin">
              <LayoutDashboard className="mr-2 h-4 w-4" />
              <span>Dashboard</span>
            </NavLink>
            <NavLink href="/admin/juegos">
              <Gamepad2 className="mr-2 h-4 w-4" />
              <span>Juegos</span>
            </NavLink>
            <NavLink href="/admin/usuarios">
              <Users className="mr-2 h-4 w-4" />
              <span>Usuarios</span>
            </NavLink>
            <NavLink href="/admin/premios">
              <Gift className="mr-2 h-4 w-4" />
              <span>Premios</span>
            </NavLink>
            <NavLink href="/admin/raffle">
              <Ticket className="mr-2 h-4 w-4" />
              <span>Sorteo</span>
            </NavLink>
          </nav>
          <div className="p-4 mt-auto">
            <Button onClick={handleLogout} variant="ghost" className="w-full justify-start">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Cerrar Sesión</span>
            </Button>
          </div>
        </div>
      </aside>
      <div className="flex flex-1 flex-col overflow-y-auto">
        <header className="flex h-14 items-center justify-end border-b bg-background px-6 sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <p className="text-sm text-muted-foreground">Panel de Administrador</p>
              <Button variant="ghost" size="sm" onClick={handleLogout} className="flex">
                <LogOut className="mr-2 h-4 w-4" />
                Cerrar Sesión
              </Button>
            </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
