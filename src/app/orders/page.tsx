
"use client"

import { RecentOrdersTable } from "@/components/dashboard/recent-orders-table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, Filter } from "lucide-react"

export default function OrdersPage() {
  return (
    <main className="flex-1 space-y-8 p-4 pt-6 sm:p-6 lg:p-8">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-3xl font-headline font-bold tracking-tight text-primary">All Orders</h2>
          <p className="text-muted-foreground">Detailed view of all transactions and order history.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <Filter className="h-4 w-4" /> Filters
          </Button>
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        </div>
      </div>

      <RecentOrdersTable />
    </main>
  )
}
