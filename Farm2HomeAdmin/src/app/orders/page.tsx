
"use client"

import { collection, doc } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase, updateDocumentNonBlocking } from "@/firebase/index"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Truck, CheckCircle2, Clock, Loader2, MoreVertical, Settings2 } from "lucide-react"
import { toast } from "@/hooks/use-toast"

export default function OrdersPage() {
  const firestore = useFirestore()
  const ordersQuery = useMemoFirebase(() => collection(firestore, "orders"), [firestore])
  const { data: orders, isLoading } = useCollection(ordersQuery)

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'shipped': return <Truck className="h-3 w-3" />
      case 'delivered': return <CheckCircle2 className="h-3 w-3" />
      default: return <Clock className="h-3 w-3" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'shipped': return 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:border-blue-500/20'
      case 'delivered': return 'bg-green-50 text-green-600 border-green-100 dark:bg-green-500/10 dark:text-[#4ade80] dark:border-green-500/20'
      case 'processing': return 'bg-orange-50 text-orange-600 border-orange-100 dark:bg-orange-500/10 dark:text-orange-400 dark:border-orange-500/20'
      default: return 'bg-slate-50 text-slate-500 border-slate-100 dark:bg-muted dark:text-muted-foreground dark:border-border'
    }
  }

  function handleUpdateStatus(orderId: string, newStatus: string) {
    const orderRef = doc(firestore, "orders", orderId)
    updateDocumentNonBlocking(orderRef, { status: newStatus })
    toast({ title: "Order Updated", description: `Protocol set to ${newStatus}.` })
  }

  return (
    <main className="p-6 lg:p-10 space-y-8">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-foreground">Order Management</h2>
        <p className="text-slate-500 dark:text-muted-foreground text-sm">Track and manage platform sales and logistics.</p>
      </div>

      <Card className="border-none shadow-sm overflow-hidden bg-white dark:bg-card rounded-tr-2xl rounded-bl-2xl rounded-tl-none rounded-br-none">
        <CardHeader className="bg-slate-50/50 dark:bg-muted border-b dark:border-border">
          <div className="flex items-center gap-2">
            <CardTitle className="text-lg font-bold text-slate-900 dark:text-foreground">Transaction History</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="h-64 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary/30" />
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-slate-50 dark:bg-muted">
                <TableRow className="dark:border-border">
                  <TableHead className="px-6 font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Order Ref</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Product</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Value</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Status</TableHead>
                  <TableHead className="px-6 text-right font-bold text-[10px] uppercase tracking-widest text-slate-500 dark:text-muted-foreground">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders?.map((order) => (
                  <TableRow key={order.id} className="hover:bg-slate-50 dark:hover:bg-accent transition-colors border-b dark:border-border last:border-0">
                    <TableCell className="px-6">
                      <div className="font-bold text-slate-900 dark:text-foreground">#{order.id.slice(0, 8).toUpperCase()}</div>
                      <div className="text-[10px] text-slate-400 dark:text-muted-foreground font-bold uppercase tracking-widest">Date: {order.orderDate ? new Date(order.orderDate).toLocaleDateString() : 'N/A'}</div>
                    </TableCell>
                    <TableCell className="text-sm font-medium text-slate-800 dark:text-sidebar-foreground">
                      {order.cropName || 'Batch Listing'}
                    </TableCell>
                    <TableCell className="text-sm font-bold text-slate-900 dark:text-foreground">₹{order.totalAmount?.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge className={`gap-1.5 px-3 py-1 rounded-tr-lg rounded-bl-lg rounded-tl-none rounded-br-none border ${getStatusColor(order.status)}`} variant="outline">
                        {getStatusIcon(order.status)}
                        <span className="capitalize">{order.status || 'Pending'}</span>
                      </Badge>
                    </TableCell>
                    <TableCell className="px-6 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none">
                          <DropdownMenuItem onClick={() => handleUpdateStatus(order.id, 'Processing')} className="text-[10px] font-bold uppercase tracking-widest py-2.5">Set Processing</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleUpdateStatus(order.id, 'Shipped')} className="text-[10px] font-bold uppercase tracking-widest py-2.5">Set Shipped</DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleUpdateStatus(order.id, 'Delivered')} className="text-[10px] font-bold uppercase tracking-widest py-2.5">Set Delivered</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {(!orders || orders.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={5} className="h-48 text-center text-slate-400 dark:text-muted-foreground italic">No orders found.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </main>
  )
}
