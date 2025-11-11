import { SidebarProvider, Sidebar, SidebarTrigger, SidebarInset, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { LayoutDashboard, Users } from 'lucide-react';
import { Logo } from '@/components/Logo';
import Link from 'next/link';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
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
                <Link href="/admin">
                  <LayoutDashboard />
                  Dashboard
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild>
                <Link href="/admin/users">
                  <Users />
                  Usuarios
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </div>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-12 items-center justify-between border-b bg-background px-4 md:justify-end">
            <SidebarTrigger className="md:hidden" />
            <p className="text-sm text-muted-foreground">Panel de Administrador</p>
        </header>
        <main className="p-4 sm:p-6 md:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
