
import { StatsCards } from "@/components/dashboard/stats-cards"
import { RecentOrdersTable } from "@/components/dashboard/recent-orders-table"

export default function DashboardPage() {
  return (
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
  )
}
