
"use client"

import { collection } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase/index"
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
import { ShoppingCart, Eye, Package, Truck, CheckCircle2, Clock, Loader2 } from "lucide-react"

export default function OrdersPage() {
  const firestore = useFirestore()
  const ordersQuery = useMemoFirebase(() => collection(firestore, "orders"), [firestore])
  const { data: orders, isLoading } = useCollection(ordersQuery)

  const getStatusIcon = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'shipped': return <Truck className="h-3 w-3" />
      case 'delivered': return <CheckCircle2 className="h-3 w-3" />
      case 'processing': return <Package className="h-3 w-3" />
      default: return <Clock className="h-3 w-3" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'shipped': return 'bg-blue-50 text-blue-600 border-blue-100'
      case 'delivered': return 'bg-green-50 text-green-600 border-green-100'
      case 'processing': return 'bg-orange-50 text-orange-600 border-orange-100'
      default: return 'bg-slate-50 text-slate-500 border-slate-100'
    }
  }

  return (
    <main className="p-6 lg:p-10 space-y-8">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Order Management</h2>
        <p className="text-slate-500 text-sm">Track and manage platform sales and logistics.</p>
      </div>

      <Card className="border-none shadow-sm overflow-hidden bg-white">
        <CardHeader className="bg-slate-50/50 border-b">
          <div className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg font-bold">Transaction History</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="h-64 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary/30" />
            </div>
          ) : (
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead className="px-6 font-bold text-[10px] uppercase tracking-widest text-slate-500">Order Ref</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500">Product</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500">Value</TableHead>
                  <TableHead className="font-bold text-[10px] uppercase tracking-widest text-slate-500">Status</TableHead>
                  <TableHead className="px-6 text-right font-bold text-[10px] uppercase tracking-widest text-slate-500">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders?.map((order) => (
                  <TableRow key={order.id} className="hover:bg-slate-50 transition-colors border-b last:border-0">
                    <TableCell className="px-6">
                      <div className="font-bold text-slate-900">#{order.id.slice(0, 8).toUpperCase()}</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Date: {new Date(order.orderDate).toLocaleDateString()}</div>
                    </TableCell>
                    <TableCell className="text-sm font-medium text-slate-800">
                      {order.cropName || 'Batch Listing'}
                    </TableCell>
                    <TableCell className="text-sm font-bold text-slate-900">₹{order.totalAmount?.toLocaleString()}</TableCell>
                    <TableCell>
                      <Badge className={`gap-1.5 px-3 py-1 rounded-full border ${getStatusColor(order.status)}`} variant="outline">
                        {getStatusIcon(order.status)}
                        <span className="capitalize">{order.status || 'Pending'}</span>
                      </Badge>
                    </TableCell>
                    <TableCell className="px-6 text-right">
                      <Button variant="outline" size="sm" className="h-8 rounded-lg gap-1 border-slate-200 text-slate-600 hover:bg-slate-50">
                        <Eye className="h-3.5 w-3.5" /> Details
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {(!orders || orders.length === 0) && (
                  <TableRow>
                    <TableCell colSpan={5} className="h-48 text-center text-slate-400 italic">No orders found.</TableCell>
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
