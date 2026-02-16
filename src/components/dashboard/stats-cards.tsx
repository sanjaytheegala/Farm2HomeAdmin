
"use client"

import { collection } from "firebase/firestore"
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase/index"
import { 
  Users, 
  CreditCard, 
  Box, 
  Activity,
  Loader2
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function StatsCards() {
  const firestore = useFirestore()
  
  const usersQuery = useMemoFirebase(() => collection(firestore, "users"), [firestore])
  const cropsQuery = useMemoFirebase(() => collection(firestore, "crops"), [firestore])
  const ordersQuery = useMemoFirebase(() => collection(firestore, "orders"), [firestore])

  const { data: users, isLoading: usersLoading } = useCollection(usersQuery)
  const { data: crops, isLoading: cropsLoading } = useCollection(cropsQuery)
  const { data: orders, isLoading: ordersLoading } = useCollection(ordersQuery)

  const farmerCount = (users || []).filter(u => u.role?.toLowerCase() === "farmer").length
  const consumerCount = (users || []).filter(u => u.role?.toLowerCase() === "consumer").length
  const cropCount = (crops || []).length
  const pendingOrderCount = (orders || []).filter(o => o.status?.toLowerCase() === "pending").length

  const stats = [
    {
      title: "Active Farmers",
      value: farmerCount,
      icon: Users,
      isLoading: usersLoading
    },
    {
      title: "Registered Buyers",
      value: consumerCount,
      icon: Users,
      isLoading: usersLoading
    },
    {
      title: "Inventory Units",
      value: cropCount,
      icon: Box,
      isLoading: cropsLoading
    },
    {
      title: "Awaiting Processing",
      value: pendingOrderCount,
      icon: Activity,
      isLoading: ordersLoading
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title} className="shadow-none border-border bg-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {stat.title}
            </CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground/50" />
          </CardHeader>
          <CardContent>
            {stat.isLoading ? (
              <Loader2 className="h-6 w-6 animate-spin text-primary/30" />
            ) : (
              <div className="text-2xl font-bold tracking-tight">{stat.value.toLocaleString()}</div>
            )}
            <p className="text-[10px] text-muted-foreground mt-1">Real-time database count</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
