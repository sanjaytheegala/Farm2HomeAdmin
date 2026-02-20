
"use client"

import { collection } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase/index"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ExternalLink, Eye, Loader2, ShoppingCart } from "lucide-react"
import Link from "next/link"

export function RecentOrdersTable() {
  const firestore = useFirestore()
  const ordersQuery = useMemoFirebase(() => collection(firestore, "orders"), [firestore])
  const { data: orders, isLoading } = useCollection(ordersQuery)

  const recentOrders = (orders || [])
    .sort((a, b) => {
      const dateA = a.orderDate ? new Date(a.orderDate).getTime() : 0;
      const dateB = b.orderDate ? new Date(b.orderDate).getTime() : 0;
      return dateB - dateA;
    })
    .slice(0, 5)

  return (
    <Card className="h-full shadow-md border-none rounded-2xl bg-white dark:bg-card overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between px-6 py-6 border-b border-slate-50 dark:border-border">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-slate-50 dark:bg-muted rounded-xl text-slate-600 dark:text-sidebar-foreground">
            <ShoppingCart className="h-5 w-5" />
          </div>
          <CardTitle className="text-xl font-bold text-slate-800 dark:text-foreground">
            Recent Orders
          </CardTitle>
        </div>
        <Button variant="default" size="sm" asChild className="bg-[#4fa0ff] hover:bg-[#4fa0ff]/90 text-white rounded-full px-5 font-bold text-xs uppercase transition-all shadow-md shadow-[#4fa0ff]/20">
          <Link href="/orders">
            View All <ExternalLink className="h-3 w-3 ml-1.5" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#4fa0ff]/40" />
          </div>
        ) : recentOrders.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center text-center p-8">
            <ShoppingCart className="h-16 w-16 text-slate-200 dark:text-muted mb-4" />
            <h4 className="text-slate-800 dark:text-foreground font-bold">No orders found</h4>
            <p className="text-slate-400 dark:text-muted-foreground text-sm mt-1">New transactions will appear here automatically.</p>
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-slate-50 dark:bg-muted">
              <TableRow className="border-none">
                <TableHead className="py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-muted-foreground pl-6">Order ID</TableHead>
                <TableHead className="py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-muted-foreground">Total</TableHead>
                <TableHead className="py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-muted-foreground">Status</TableHead>
                <TableHead className="py-4 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-muted-foreground text-right pr-6">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentOrders.map((order) => (
                <TableRow key={order.id} className="group transition-all duration-200 hover:bg-slate-50 dark:hover:bg-accent border-b border-slate-50 dark:border-border">
                  <TableCell className="py-5 font-mono text-xs font-bold text-slate-400 dark:text-muted-foreground pl-6">
                    #{order.id.slice(0, 8).toUpperCase()}
                  </TableCell>
                  <TableCell className="py-5">
                    <span className="font-black text-slate-800 dark:text-foreground tracking-tight">₹{order.totalAmount?.toLocaleString()}</span>
                  </TableCell>
                  <TableCell className="py-5">
                    <Badge
                      variant={
                        order.status === "Completed" || order.status === "Delivered"
                          ? "default"
                          : order.status === "Pending"
                          ? "secondary"
                          : "outline"
                      }
                      className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                        order.status === "Completed" ? "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-[#4ade80]" : ""
                      }`}
                    >
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-5 text-right pr-6">
                    <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full text-slate-400 dark:text-muted-foreground hover:text-[#4fa0ff] hover:bg-[#4fa0ff]/10">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
