import { Link, usePage } from '@inertiajs/react';
import { 
    BookOpen, 
    LayoutGrid, 
    Users, 
    Home,
    Coins, 
    Megaphone, 
    FolderOpen,
    MessageSquare,
    UserCheck,
    Shield,
    FileText
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarGroup,
    SidebarGroupLabel,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import { useCurrentUrl } from '@/hooks/use-current-url';
import type { NavItem } from '@/types';

const footerNavItems: NavItem[] = [
    {
        title: 'Bantuan Sistem',
        href: '#',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    const { auth } = usePage().props;
    const { isCurrentUrl } = useCurrentUrl();
    const userRole = (auth?.user?.role as string) || 'warga';

    const isAdmin = userRole === 'admin';
    const isWarga = userRole === 'warga';
    const isBendahara = userRole === 'bendahara';
    const isSekretaris = userRole === 'sekretaris';
    const isPimpinan = userRole === 'pimpinan';

    const hasMasterAccess = ['admin', 'sekretaris', 'pimpinan'].includes(userRole);
    const hasReportAccess = ['admin', 'bendahara', 'sekretaris', 'pimpinan'].includes(userRole);

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="space-y-4">
                
                {/* GROUP 1: Platform Core */}
                <SidebarGroup className="px-2 py-0">
                    <SidebarGroupLabel>Platform</SidebarGroupLabel>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild isActive={isCurrentUrl(dashboard())} tooltip="Dashboard">
                                <Link href={dashboard()} prefetch>
                                    <LayoutGrid />
                                    <span>Dashboard</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroup>

                {/* GROUP 2: Data Master (Admin, Sekretaris, Pimpinan) */}
                {hasMasterAccess && (
                    <SidebarGroup className="px-2 py-0">
                        <SidebarGroupLabel>Data Master</SidebarGroupLabel>
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={isCurrentUrl('/residents')} tooltip="Data Warga">
                                    <Link href="/residents" prefetch>
                                        <Users />
                                        <span>Data Warga</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                            <SidebarMenuItem>
                                <SidebarMenuButton asChild isActive={isCurrentUrl('/properties')} tooltip="Unit Properti">
                                    <Link href="/properties" prefetch>
                                        <Home />
                                        <span>Unit Properti</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroup>
                )}

                {/* GROUP 3: Keuangan & Dues */}
                <SidebarGroup className="px-2 py-0">
                    <SidebarGroupLabel>Keuangan & Iuran</SidebarGroupLabel>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild isActive={isCurrentUrl('/finance') || isCurrentUrl('/finance/dues')} tooltip="Keuangan & Iuran">
                                <Link href="/finance" prefetch>
                                    <Coins />
                                    <span>Keuangan & Iuran</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroup>

                {/* GROUP 4: Aktivitas & Administrasi */}
                <SidebarGroup className="px-2 py-0">
                    <SidebarGroupLabel>Administrasi & Agenda</SidebarGroupLabel>
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild isActive={isCurrentUrl('/documents')} tooltip="Surat & Notulen">
                                <Link href="/documents" prefetch>
                                    <FolderOpen />
                                    <span>Surat & Notulen</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild isActive={isCurrentUrl('/announcements')} tooltip="Pengumuman & Agenda">
                                <Link href="/announcements" prefetch>
                                    <Megaphone />
                                    <span>Pengumuman & Agenda</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                        <SidebarMenuItem>
                            <SidebarMenuButton asChild isActive={isCurrentUrl('/complaints')} tooltip="Pengaduan Warga">
                                <Link href="/complaints" prefetch>
                                    <MessageSquare />
                                    <span>Pengaduan Warga</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroup>

                {/* GROUP 5: Akses Kontrol & Pengaturan (Admin / Report users) */}
                {(isAdmin || hasReportAccess) && (
                    <SidebarGroup className="px-2 py-0">
                        <SidebarGroupLabel>Akses & Pengaturan</SidebarGroupLabel>
                        <SidebarMenu>
                            {isAdmin && (
                                <>
                                    <SidebarMenuItem>
                                        <SidebarMenuButton asChild isActive={isCurrentUrl('/admin/users')} tooltip="Manajemen Pengguna">
                                            <Link href="/admin/users" prefetch>
                                                <UserCheck />
                                                <span>Manajemen Pengguna</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                    <SidebarMenuItem>
                                        <SidebarMenuButton asChild isActive={isCurrentUrl('/admin/roles')} tooltip="Manajemen Role">
                                            <Link href="/admin/roles" prefetch>
                                                <Shield />
                                                <span>Manajemen Role</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                </>
                            )}
                            {hasReportAccess && (
                                <SidebarMenuItem>
                                    <SidebarMenuButton asChild isActive={isCurrentUrl('/reports')} tooltip="Pusat Laporan PDF">
                                        <Link href="/reports" prefetch>
                                            <FileText />
                                            <span>Pusat Laporan PDF</span>
                                        </Link>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            )}
                        </SidebarMenu>
                    </SidebarGroup>
                )}

            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
            </SidebarFooter>
        </Sidebar>
    );
}
