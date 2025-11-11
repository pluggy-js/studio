
'use client';

import { SidebarProvider, Sidebar, SidebarTrigger, SidebarInset, SidebarMenu, SidebarMenuItem, SidebarMenuButton, useSidebar } from '@/components/ui/sidebar';
import { LayoutDashboard, Users, LogOut, Gamepad2, Gift, UserPlus, Ticket } from 'lucide-react';
import { Logo } from '@/components/Logo';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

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
    <SidebarProvider>
      <Sidebar>
        <div className="flex h-full flex-col">
          <div className="flex items-center gap-2 p-2 h-16 border-b">
            <Logo />
            <div className="flex flex-col">
              <h2 className="text-lg font-bold text-sidebar-primary">EDSAFEST</h2>
              <p className="text-sm text-sidebar-foreground/80">Admin Panel</p>
            </div>
          </div>
          <SidebarMenu className="flex-1 p-2">
            <SidebarMenuItem>
                <NavLink href="/admin">
                  <LayoutDashboard />
                  <span>Dashboard</span>
                </NavLink>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <NavLink href="/admin/juegos">
                  <Gamepad2 />
                  <span>Juegos</span>
                </NavLink>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <NavLink href="/admin/usuarios">
                  <Users />
                  <span>Usuarios</span>
                </NavLink>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <NavLink href="/admin/premios">
                  <Gift />
                  <span>Premios</span>
                </NavLink>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <NavLink href="/admin/raffle">
                  <Ticket />
                  <span>Sorteo</span>
                </NavLink>
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarMenu className="p-2">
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
        <header className="flex h-14 items-center justify-between border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
            <SidebarTrigger className="sm:hidden" />
            <div className="flex items-center gap-4 ml-auto">
              <p className="text-sm text-muted-foreground">Panel de Administrador</p>
              <Button variant="ghost" size="sm" onClick={handleLogout} className="hidden md:flex">
                <LogOut className="mr-2 h-4 w-4" />
                Cerrar Sesión
              </Button>
            </div>
        </header>
        <main className="p-4 sm:p-6 md:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
