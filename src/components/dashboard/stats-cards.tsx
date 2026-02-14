
"use client"

import { 
  Users, 
  ShoppingBag, 
  Sprout, 
  Clock, 
  ArrowUpRight, 
  ArrowDownRight 
} from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const stats = [
  {
    title: "Total Farmers",
    value: "1,245",
    description: "Active producers",
    icon: Users,
    trend: "+12% from last month",
    trendType: "up",
    color: "text-primary",
  },
  {
    title: "Total Consumers",
    value: "8,720",
    description: "Registered buyers",
    icon: ShoppingBag,
    trend: "+18% from last month",
    trendType: "up",
    color: "text-secondary",
  },
  {
    title: "Active Crops",
    value: "342",
    description: "Available categories",
    icon: Sprout,
    trend: "-2% from last month",
    trendType: "down",
    color: "text-primary",
  },
  {
    title: "Pending Orders",
    value: "56",
    description: "Awaiting confirmation",
    icon: Clock,
    trend: "+5% from yesterday",
    trendType: "up",
    color: "text-orange-500",
  },
]

export function StatsCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat) => (
        <Card key={stat.title} className="overflow-hidden transition-all hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {stat.title}
            </CardTitle>
            <stat.icon className={`h-4 w-4 ${stat.color}`} />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-headline">{stat.value}</div>
            <div className="flex items-center mt-1 text-xs">
              {stat.trendType === "up" ? (
                <ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
              ) : (
                <ArrowDownRight className="mr-1 h-3 w-3 text-red-500" />
              )}
              <span className={stat.trendType === "up" ? "text-green-500" : "text-red-500"}>
                {stat.trend.split(" ")[0]}
              </span>
              <span className="ml-1 text-muted-foreground">
                {stat.trend.split(" ").slice(1).join(" ")}
              </span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground/60 italic">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
