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
import { ExternalLink, Eye, Pencil, Loader2 } from "lucide-react"
import Link from "next/link"

export function RecentOrdersTable() {
  const firestore = useFirestore()
  const ordersQuery = useMemoFirebase(() => collection(firestore, "orders"), [firestore])
  const { data: orders, isLoading } = useCollection(ordersQuery)

  // Sort by date and take recent ones
  const recentOrders = (orders || [])
    .sort((a, b) => {
      const dateA = a.orderDate ? new Date(a.orderDate).getTime() : 0;
      const dateB = b.orderDate ? new Date(b.orderDate).getTime() : 0;
      return dateB - dateA;
    })
    .slice(0, 5)

  return (
    <Card className="shadow-md border-white/50 hover:shadow-lg transition-shadow duration-300">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-xl font-headline font-semibold text-primary">
          Recent Orders
        </CardTitle>
        <Button variant="outline" size="sm" asChild className="gap-1.5 border-primary text-primary hover:bg-primary hover:text-white transition-all">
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
                <TableHead className="w-[120px] rounded-l-lg">Order ID</TableHead>
                <TableHead>Total Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead className="text-right rounded-r-lg">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentOrders.map((order) => (
                <TableRow key={order.id} className="group transition-all duration-200 hover:bg-primary/5 hover:scale-[1.002] border-b border-muted/50">
                  <TableCell className="font-medium font-code text-primary group-hover:underline cursor-pointer">
                    {order.id.slice(0, 8)}...
                  </TableCell>
                  <TableCell className="font-bold">${order.totalAmount?.toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        order.status === "Completed" || order.status === "Delivered"
                          ? "default"
                          : order.status === "Pending"
                          ? "secondary"
                          : order.status === "Cancelled"
                          ? "destructive"
                          : "outline"
                      }
                      className={`
                        ${(order.status === "Completed" || order.status === "Delivered") ? "bg-primary shadow-sm" : ""}
                        ${order.status === "Pending" ? "bg-secondary/20 text-secondary-foreground" : ""}
                      `}
                    >
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {order.orderDate ? new Date(order.orderDate).toLocaleDateString() : 'N/A'}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:bg-primary/10 hover:text-primary rounded-full transition-all">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:bg-accent/20 hover:text-accent-foreground rounded-full transition-all">
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {recentOrders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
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
