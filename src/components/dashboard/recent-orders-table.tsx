"use client"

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
import { ExternalLink, Eye, Pencil } from "lucide-react"

const orders = [
  {
    id: "ORD-1234",
    customer: "Alice Johnson",
    farmer: "Green Valley Farm",
    amount: "$124.50",
    status: "Completed",
    date: "2023-10-24",
  },
  {
    id: "ORD-1235",
    customer: "Bob Miller",
    farmer: "Sunshine Acres",
    amount: "$45.00",
    status: "Pending",
    date: "2023-10-25",
  },
  {
    id: "ORD-1236",
    customer: "Charlie Davis",
    farmer: "Rich Soil Co.",
    amount: "$210.20",
    status: "Processing",
    date: "2023-10-25",
  },
  {
    id: "ORD-1237",
    customer: "Diana Prince",
    farmer: "Harvest Moon",
    amount: "$89.99",
    status: "Completed",
    date: "2023-10-26",
  },
  {
    id: "ORD-1238",
    customer: "Edward Norton",
    farmer: "Green Valley Farm",
    amount: "$15.40",
    status: "Cancelled",
    date: "2023-10-26",
  },
]

export function RecentOrdersTable() {
  return (
    <Card className="shadow-md border-white/50 hover:shadow-lg transition-shadow duration-300">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-xl font-headline font-semibold text-primary">
          Recent Orders
        </CardTitle>
        <Button variant="outline" size="sm" className="gap-1.5 border-primary text-primary hover:bg-primary hover:text-white transition-all">
          View All <ExternalLink className="h-3 w-3" />
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/30 border-none">
              <TableHead className="w-[120px] rounded-l-lg">Order ID</TableHead>
              <TableHead>Customer Name</TableHead>
              <TableHead>Farmer Name</TableHead>
              <TableHead>Total Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right rounded-r-lg">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id} className="group transition-all duration-200 hover:bg-primary/5 hover:scale-[1.002] border-b border-muted/50">
                <TableCell className="font-medium font-code text-primary group-hover:underline cursor-pointer">
                  {order.id}
                </TableCell>
                <TableCell className="font-medium">{order.customer}</TableCell>
                <TableCell className="text-muted-foreground">{order.farmer}</TableCell>
                <TableCell className="font-bold">{order.amount}</TableCell>
                <TableCell>
                  <Badge
                    variant={
                      order.status === "Completed"
                        ? "default"
                        : order.status === "Pending"
                        ? "secondary"
                        : order.status === "Cancelled"
                        ? "destructive"
                        : "outline"
                    }
                    className={`
                      ${order.status === "Completed" ? "bg-primary shadow-sm" : ""}
                      ${order.status === "Pending" ? "bg-secondary/20 text-secondary-foreground" : ""}
                    `}
                  >
                    {order.status}
                  </Badge>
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
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}