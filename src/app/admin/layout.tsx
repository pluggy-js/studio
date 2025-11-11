
'use client';

import { SidebarProvider, Sidebar, SidebarTrigger, SidebarInset, SidebarMenu, SidebarMenuItem, SidebarMenuButton, useSidebar } from '@/components/ui/sidebar';
import { LayoutDashboard, Users, LogOut, Gamepad2, Gift, UserPlus } from 'lucide-react';
import { Logo } from '@/components/Logo';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useEffect } from 'react';

const NavLink = ({ href, children }: { href: string, children: React.ReactNode }) => {
    const { setOpenMobile, isMobile } = useSidebar();

    const handleClick = () => {
        if (isMobile) {
            setOpenMobile(false);
        }
    };

    return (
        <Link href={href} onClick={handleClick}>
            {children}
        </Link>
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
          <div className="flex items-center gap-2 p-2">
            <Logo />
            <div className="flex flex-col">
              <h2 className="text-lg font-bold text-sidebar-primary">EDSAFEST</h2>
              <p className="text-sm text-sidebar-foreground/80">Admin Panel</p>
            </div>
          </div>
          <SidebarMenu className="flex-1 p-2">
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <NavLink href="/admin">
                  <LayoutDashboard />
                  Dashboard
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <NavLink href="/admin/juegos">
                  <Gamepad2 />
                  Juegos
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <NavLink href="/admin/usuarios">
                  <Users />
                  Usuarios
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <NavLink href="/admin/premios">
                  <Gift />
                  Premios
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <SidebarMenu className="p-2">
            <SidebarMenuItem>
              <SidebarMenuButton onClick={handleLogout}>
                <LogOut />
                Cerrar Sesión
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-12 items-center justify-between border-b bg-background px-4 md:justify-end">
            <SidebarTrigger className="md:hidden" />
            <div className="flex items-center gap-4">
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
