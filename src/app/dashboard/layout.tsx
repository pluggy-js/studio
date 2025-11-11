'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Coins,
  Gamepad2,
  Gift,
  Home,
  LogOut,
  Ticket,
  User as UserIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useGame } from '@/context/GameContext';
import { Logo } from '@/components/Logo';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { player, setPlayer } = useGame();
  const router = useRouter();
  const pathname = usePathname();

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

  if (!player) {
    if (typeof window !== 'undefined') {
      router.replace('/');
    }
    return (
      <div className="flex min-h-screen items-center justify-center">
        Redirigiendo al inicio...
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-muted/40">
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-60 flex-col border-r bg-background sm:flex">
        <div className="flex h-16 items-center gap-2 border-b px-6">
          <Logo />
          <h1 className="text-xl font-bold text-primary font-headline">EDSAFEST</h1>
        </div>
        <nav className="flex flex-col gap-1 p-4">
          {navItems.map(item => (
            <Link key={item.href} href={item.href}>
              <Button
                variant={pathname === item.href ? 'secondary' : 'ghost'}
                className="w-full justify-start"
              >
                <item.icon className="mr-2 h-4 w-4" />
                {item.label}
              </Button>
            </Link>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-2 p-4">
           <Button variant="ghost" onClick={handleLogout} className="w-full justify-start">
             <LogOut className="mr-2 h-4 w-4" />
             Cerrar Sesión
           </Button>
        </div>
      </aside>
      <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-64">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
           <div className="sm:hidden">
             {/* Mobile Menu can be added here if needed */}
             <Logo />
           </div>
           <div className="flex items-center gap-4 ml-auto">
              <div className="flex items-center gap-2">
                <UserIcon className="h-5 w-5 text-muted-foreground" />
                <span className="font-semibold">{player.username}</span>
              </div>
              <div className="flex items-center gap-2 font-bold text-primary">
                <Coins className="h-5 w-5" />
                <span>{player.score}</span>
              </div>
           </div>
        </header>
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
            {children}
        </main>
      </div>
    </div>
  );
}
