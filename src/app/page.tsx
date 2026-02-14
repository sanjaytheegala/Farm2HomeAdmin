
import { AdminHeader } from "@/components/layout/admin-header"
import { AdminSidebar } from "@/components/layout/admin-sidebar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { RecentOrdersTable } from "@/components/dashboard/recent-orders-table"

export default function DashboardPage() {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AdminSidebar />
        <SidebarInset>
          <AdminHeader />
          <main className="flex-1 space-y-8 p-4 pt-6 sm:p-6 lg:p-8">
            <div className="flex flex-col gap-2">
              <h2 className="text-3xl font-headline font-bold tracking-tight text-primary">
                Dashboard Overview
              </h2>
              <p className="text-muted-foreground">
                Welcome back! Here's what's happening on your agriculture platform today.
              </p>
            </div>

            <StatsCards />

            <div className="grid gap-8 lg:grid-cols-1">
              <RecentOrdersTable />
            </div>
          </main>
          <footer className="border-t bg-muted/20 p-4 text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} Farm2Home Agriculture Platform Admin. Built with sustainability in mind.
          </footer>
        </SidebarInset>
      </div>
    </SidebarProvider>
  )
}
