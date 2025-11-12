
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Coins,
  Gamepad2,
  Gift,
  Home,
  LogOut,
  PanelLeft,
  Settings,
  Ticket,
  User as UserIcon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useGame } from '@/context/GameContext';
import { Logo } from '@/components/Logo';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useState } from 'react';
import { ForcePasswordChange } from '@/components/user/ForcePasswordChange';

const NavLink = ({ href, children, onClick }: { href: string, children: React.ReactNode, onClick?: () => void }) => {
    const pathname = usePathname();
    const isActive = pathname === href;

    return (
        <Button asChild variant={isActive ? 'secondary' : 'ghost'} className="w-full justify-start" onClick={onClick}>
            <Link href={href}>
                {children}
            </Link>
        </Button>
    );
};

const navItems = [
    { href: '/dashboard', label: 'Inicio', icon: Home },
    { href: '/dashboard/juegos', label: 'Juegos', icon: Gamepad2 },
    { href: '/dashboard/premios', label: 'Premios', icon: Gift },
    { href: '/dashboard/raffle', label: 'Sorteo', icon: Ticket },
];

const SidebarContent = ({ onLinkClick }: { onLinkClick?: () => void }) => {
    const { setPlayer } = useGame();
    const router = useRouter();

    const handleLogout = () => {
        if (onLinkClick) onLinkClick();
        setPlayer(null);
        router.push('/');
    };
    
    return (
        <div className="flex h-full flex-col">
           <div className="flex h-16 items-center gap-2 px-6">
              <Logo />
              <h1 className="text-xl font-bold text-primary font-headline">EDSAFEST</h1>
            </div>
            <nav className="flex-1 p-4 space-y-2">
                 {navItems.map(item => (
                    <NavLink key={item.href} href={item.href} onClick={onLinkClick}>
                      <item.icon className="mr-2 h-4 w-4" />
                      <span>{item.label}</span>
                    </NavLink>
                  ))}
            </nav>

             <div className="p-4 mt-auto border-t">
                <NavLink href="/dashboard/settings" onClick={onLinkClick}>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Preferencias</span>
                </NavLink>
                <Button onClick={handleLogout} variant="ghost" className="w-full justify-start mt-2">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Cerrar Sesión</span>
                </Button>
            </div>
        </div>
    );
}


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { player } = useGame();
  const router = useRouter();
  const [isSheetOpen, setIsSheetOpen] = useState(false);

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
    <div className="flex min-h-screen w-full bg-background">
      <aside className="hidden w-64 flex-shrink-0 border-r bg-background sm:flex sticky top-0 h-screen">
        <SidebarContent />
      </aside>
      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-4 border-b bg-background px-4 sm:justify-end sm:px-6">
            <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                <SheetTrigger asChild>
                    <Button size="icon" variant="outline" className="sm:hidden">
                        <PanelLeft className="h-5 w-5" />
                        <span className="sr-only">Toggle Sidebar</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="left" className="sm:max-w-xs p-0">
                    <SidebarContent onLinkClick={() => setIsSheetOpen(false)} />
                </SheetContent>
            </Sheet>
           <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <UserIcon className="h-5 w-5 text-muted-foreground" />
                <span className="font-semibold">{player.username}</span>
              </div>
           </div>
        </header>
        <main className="flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8 overflow-y-auto">
            {children}
        </main>
      </div>
      <ForcePasswordChange />
    </div>
  );
}
