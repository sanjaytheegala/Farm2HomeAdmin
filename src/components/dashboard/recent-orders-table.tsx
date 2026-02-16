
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
import { ExternalLink, Eye, Pencil, Loader2, ShoppingCart } from "lucide-react"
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
    <Card className="h-full shadow-md border-white/50 glass-effect">
      <CardHeader className="flex flex-row items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-primary/10 rounded-lg">
            <ShoppingCart className="h-4 w-4 text-primary" />
          </div>
          <CardTitle className="text-xl font-headline font-semibold text-primary">
            Recent Orders
          </CardTitle>
        </div>
        <Button variant="outline" size="sm" asChild className="gap-1.5 border-primary text-primary hover:bg-primary hover:text-white transition-all rounded-full">
          <Link href="/orders">
            View All <ExternalLink className="h-3 w-3" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex h-40 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary/50" />
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30 border-none">
                <TableHead className="rounded-l-lg">ID</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right rounded-r-lg">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentOrders.map((order) => (
                <TableRow key={order.id} className="group transition-all duration-200 hover:bg-primary/5 border-b border-muted/50">
                  <TableCell className="font-medium font-code text-xs">
                    {order.id.slice(0, 6).toUpperCase()}
                  </TableCell>
                  <TableCell className="font-bold text-sm">${order.totalAmount?.toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        order.status === "Completed" || order.status === "Delivered"
                          ? "default"
                          : order.status === "Pending"
                          ? "secondary"
                          : "outline"
                      }
                      className="text-[10px] px-2 py-0"
                    >
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full">
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {recentOrders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                    No orders found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}
