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
        <Card key={stat.title} className="group overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-xl border-white/50 bg-card/50 backdrop-blur-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground group-hover:text-primary transition-colors">
              {stat.title}
            </CardTitle>
            <div className={`p-2 rounded-lg bg-muted/50 group-hover:scale-110 transition-transform`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-headline tracking-tight">{stat.value}</div>
            <div className="flex items-center mt-1 text-xs">
              {stat.trendType === "up" ? (
                <div className="flex items-center text-green-500 bg-green-500/10 px-1.5 py-0.5 rounded-full">
                  <ArrowUpRight className="mr-0.5 h-3 w-3" />
                  <span>{stat.trend.split(" ")[0]}</span>
                </div>
              ) : (
                <div className="flex items-center text-red-500 bg-red-500/10 px-1.5 py-0.5 rounded-full">
                  <ArrowDownRight className="mr-0.5 h-3 w-3" />
                  <span>{stat.trend.split(" ")[0]}</span>
                </div>
              )}
              <span className="ml-2 text-muted-foreground">
                {stat.trend.split(" ").slice(1).join(" ")}
              </span>
            </div>
            <p className="mt-3 text-[10px] text-muted-foreground/60 uppercase tracking-wider font-semibold">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}