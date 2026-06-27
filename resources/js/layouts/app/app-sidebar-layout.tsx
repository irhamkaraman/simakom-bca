import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <div className="flex h-svh flex-1 flex-col overflow-hidden bg-sidebar">
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                <main className="flex-1 m-4 mt-0 p-4 lg:p-6 bg-background rounded-xl border border-sidebar-border/50 shadow-sm overflow-y-auto">
                    {children}
                    <div className="h-10 shrink-0" aria-hidden="true" />
                </main>
            </div>
        </AppShell>
    );
}
