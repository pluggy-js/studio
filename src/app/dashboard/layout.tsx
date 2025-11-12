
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
import { Sidebar, SidebarProvider, SidebarInset, SidebarTrigger, SidebarMenu, SidebarMenuItem, SidebarMenuButton, useSidebar, SidebarSeparator } from '@/components/ui/sidebar';

const NavLink = ({ href, children }: { href: string, children: React.ReactNode }) => {
    const { setOpenMobile, isMobile } = useSidebar();
    const pathname = usePathname();
    const isActive = pathname === href;

    const handleClick = () => {
        if (isMobile) {
            setOpenMobile(false);
        }
    };

    return (
        <SidebarMenuButton asChild variant={isActive ? 'secondary' : 'ghost'}>
            <Link href={href} onClick={handleClick}>
                {children}
            </Link>
        </SidebarMenuButton>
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
    <SidebarProvider>
      <Sidebar>
        <div className="flex h-full flex-col">
           <div className="flex h-16 items-center gap-2 border-b px-6">
              <Logo />
              <h1 className="text-xl font-bold text-primary font-headline">EDSAFEST</h1>
            </div>
            <SidebarMenu className="flex-1 p-2">
                 {navItems.map(item => (
                    <SidebarMenuItem key={item.href}>
                      <NavLink href={item.href}>
                          <item.icon />
                          <span>{item.label}</span>
                      </NavLink>
                    </SidebarMenuItem>
                  ))}
            </SidebarMenu>

             <SidebarMenu className="p-2">
                <SidebarMenuItem>
                    <NavLink href="/dashboard/settings">
                        <Settings />
                        <span>Configuraciones de usuario</span>
                    </NavLink>
                </SidebarMenuItem>
                <SidebarSeparator />
                <SidebarMenuItem>
                  <SidebarMenuButton onClick={handleLogout} variant="ghost">
                    <LogOut />
                    <span>Cerrar Sesión</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        </div>
      </Sidebar>
      <SidebarInset>
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
           <SidebarTrigger className="sm:hidden" />
           <div className="flex items-center gap-4 ml-auto">
              <div className="flex items-center gap-2">
                <UserIcon className="h-5 w-5 text-muted-foreground" />
                <span className="font-semibold">{player.username}</span>
              </div>
           </div>
        </header>
        <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
            {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
