
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Coins,
  Gamepad2,
  Gift,
  Home,
  LogOut,
  Settings,
  Ticket,
  User as UserIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGame } from '@/context/GameContext';
import { Logo } from '@/components/Logo';

const NavLink = ({ href, children }: { href: string, children: React.ReactNode }) => {
    const pathname = usePathname();
    const isActive = pathname === href;

    return (
        <Button asChild variant={isActive ? 'secondary' : 'ghost'} className="w-full justify-start">
            <Link href={href}>
                {children}
            </Link>
        </Button>
    );
};


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { player, setPlayer } = useGame();
  const router = useRouter();

  const handleLogout = () => {
    setPlayer(null);
    router.push('/');
  };

  const navItems = [
    { href: '/dashboard', label: 'Inicio', icon: Home },
    { href: '/dashboard/juegos', label: 'Juegos', icon: Gamepad2 },
    { href: '/dashboard/premios', label: 'Premios', icon: Gift },
    { href: '/dashboard/raffle', label: 'Sorteo', icon: Ticket },
  ];

  if (typeof window !== 'undefined' && !player) {
      router.replace('/');
      return (
        <div className="flex min-h-screen items-center justify-center">
          Redirigiendo al inicio...
        </div>
      );
  }
  
  if (!player) {
    // Evita el renderizado en el servidor si no hay jugador
    return null;
  }

  return (
    <div className="flex h-screen bg-background">
      <aside className="w-64 flex-shrink-0 border-r bg-background sticky top-0 h-screen">
        <div className="flex h-full flex-col">
           <div className="flex h-16 items-center gap-2 px-6">
              <Logo />
              <h1 className="text-xl font-bold text-primary font-headline">EDSAFEST</h1>
            </div>
            <nav className="flex-1 p-4 space-y-2">
                 {navItems.map(item => (
                    <NavLink key={item.href} href={item.href}>
                      <item.icon className="mr-2 h-4 w-4" />
                      <span>{item.label}</span>
                    </NavLink>
                  ))}
            </nav>

             <div className="p-4 mt-auto border-t">
                <NavLink href="/dashboard/settings">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Preferencias</span>
                </NavLink>
                <Button onClick={handleLogout} variant="ghost" className="w-full justify-start mt-2">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Cerrar Sesión</span>
                </Button>
            </div>
        </div>
      </aside>
      <div className="flex-1 flex flex-col overflow-y-auto">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-end gap-4 border-b bg-background px-6">
           <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <UserIcon className="h-5 w-5 text-muted-foreground" />
                <span className="font-semibold">{player.username}</span>
              </div>
           </div>
        </header>
        <main className="flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
            {children}
        </main>
      </div>
    </div>
  );
}
