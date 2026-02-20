"use client"

import { useState } from "react"
import { collection } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase/index"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Package, 
  Clock, 
  Truck, 
  CheckCircle,
  MoreVertical
} from "lucide-react"

const STATUS_COLUMNS = [
  { id: "pending", label: "Pending", icon: Clock, color: "text-orange-500", bg: "bg-orange-50" },
  { id: "processing", label: "Processing", icon: Package, color: "text-blue-500", bg: "bg-blue-50" },
  { id: "shipped", label: "Shipped", icon: Truck, color: "text-violet-500", bg: "bg-violet-50" },
  { id: "delivered", label: "Delivered", icon: CheckCircle, color: "text-green-500", bg: "bg-green-50" },
]

export default function OrdersLogisticsPage() {
  const firestore = useFirestore()
  const ordersQuery = useMemoFirebase(() => collection(firestore, "orders"), [firestore])
  const { data: orders } = useCollection(ordersQuery)

  const getOrdersByStatus = (status: string) => {
    return (orders || []).filter(o => (o.status?.toLowerCase() || 'pending') === status)
  }

  return (
    <main className="p-8 lg:p-12 space-y-10 max-w-[1600px] mx-auto">
      <div className="space-y-1">
        <h2 className="text-3xl font-black tracking-tight text-slate-900">Orders Logistics</h2>
        <p className="text-slate-500 font-medium text-sm">Visual Kanban workspace for marketplace fulfillment.</p>
      </div>

      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-4 overflow-x-auto pb-8">
        {STATUS_COLUMNS.map((col) => (
          <div key={col.id} className="space-y-4 min-w-[300px]">
            <div className={`flex items-center justify-between p-4 rounded-2xl ${col.bg} border border-slate-100`}>
              <div className="flex items-center gap-3">
                <col.icon className={`h-5 w-5 ${col.color}`} />
                <span className="text-sm font-black uppercase tracking-widest text-slate-700">{col.label}</span>
              </div>
              <Badge variant="outline" className="bg-white border-slate-200 text-slate-600 font-bold">{getOrdersByStatus(col.id).length}</Badge>
            </div>

            <div className="space-y-3">
              {getOrdersByStatus(col.id).length === 0 ? (
                <div className="p-12 text-center border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 text-xs font-bold uppercase tracking-widest">Empty Status</div>
              ) : (
                getOrdersByStatus(col.id).map((order) => (
                  <Card key={order.id} className="border-none master-shadow hover:ring-2 hover:ring-[#4fa0ff]/20 transition-all cursor-grab active:cursor-grabbing">
                    <CardContent className="p-5 space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <div className="text-[10px] font-black text-[#4fa0ff] uppercase tracking-widest">#{order.id.slice(0, 8).toUpperCase()}</div>
                          <div className="text-sm font-bold text-slate-800">{order.cropName || 'Produce Batch'}</div>
                        </div>
                        <MoreVertical className="h-4 w-4 text-slate-300" />
                      </div>
                      
                      <div className="flex items-center justify-between pt-2 border-t border-slate-50">
                        <div className="space-y-0.5">
                          <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Total Value</div>
                          <div className="text-sm font-black text-slate-900">₹{order.totalAmount?.toLocaleString()}</div>
                        </div>
                        <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center">
                          <span className="text-[10px] font-black text-slate-500">
                            {(order.buyerId || 'U')[0].toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}