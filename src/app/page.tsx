
import { StatsCards } from "@/components/dashboard/stats-cards"
import { RecentOrdersTable } from "@/components/dashboard/recent-orders-table"
import { SalesChart } from "@/components/dashboard/sales-chart"

export default function DashboardPage() {
  return (
    <main className="flex-1 space-y-8 p-4 pt-6 sm:p-6 lg:p-8">
      <div className="flex flex-col gap-2 animate-in fade-in slide-in-from-top-4 duration-500">
        <h2 className="text-3xl font-headline font-bold tracking-tight text-primary">
          Dashboard Overview
        </h2>
        <p className="text-muted-foreground">
          Welcome back! Here's a summary of your agriculture platform's performance.
        </p>
      </div>

      <StatsCards />

      <div className="grid gap-8 lg:grid-cols-7">
        <div className="lg:col-span-4 animate-in fade-in slide-in-from-left-4 duration-700 delay-150">
          <SalesChart />
        </div>
        <div className="lg:col-span-3 animate-in fade-in slide-in-from-right-4 duration-700 delay-150">
          <RecentOrdersTable />
        </div>
      </div>
    </main>
  )
}
