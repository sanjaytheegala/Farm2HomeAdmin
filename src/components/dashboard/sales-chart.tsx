
"use client"

import { TrendingUp } from "lucide-react"
import { Area, AreaChart, CartesianGrid, XAxis, ResponsiveContainer, Tooltip } from "recharts"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const chartData = [
  { month: "Jan", orders: 186, sales: 80 },
  { month: "Feb", orders: 305, sales: 200 },
  { month: "Mar", orders: 237, sales: 120 },
  { month: "Apr", orders: 73, sales: 190 },
  { month: "May", orders: 209, sales: 130 },
  { month: "Jun", orders: 214, sales: 140 },
]

export function SalesChart() {
  return (
    <Card className="shadow-md border-none rounded-2xl bg-white dark:bg-card p-6 h-full">
      <CardHeader className="p-0 mb-8 flex flex-row items-center justify-between">
        <div>
          <CardTitle className="text-xl font-bold text-slate-800 dark:text-foreground">Performance Analytics</CardTitle>
          <p className="text-sm text-slate-500 dark:text-muted-foreground mt-1">Order and sales trends (last 6 months)</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-[#4fa0ff]"></span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-muted-foreground">Orders</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-slate-200 dark:bg-muted"></span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-muted-foreground">Sales</span>
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#4fa0ff" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#4fa0ff" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="3 3" stroke="#f1f5f9" className="dark:stroke-border/30" />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                tickMargin={15}
              />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', backgroundColor: 'var(--card)' }}
                cursor={{ stroke: '#4fa0ff', strokeWidth: 2 }}
              />
              <Area
                dataKey="sales"
                type="natural"
                stroke="#cbd5e1"
                fill="#f1f5f9"
                className="dark:fill-muted dark:stroke-muted-foreground"
                strokeWidth={2}
              />
              <Area
                dataKey="orders"
                type="natural"
                stroke="#4fa0ff"
                fill="url(#colorOrders)"
                strokeWidth={3}
                activeDot={{ r: 6, fill: '#4fa0ff', strokeWidth: 2, stroke: '#fff' }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        
        <div className="mt-8 flex items-center justify-between pt-6 border-t border-slate-50 dark:border-border">
          <div className="flex items-center gap-2 text-[#4fa0ff]">
            <TrendingUp className="h-5 w-5" />
            <span className="text-sm font-bold">Up by 5.2% this month</span>
          </div>
          <span className="text-xs text-slate-400 dark:text-muted-foreground font-medium tracking-tight">Period: Jan 2024 - Jun 2024</span>
        </div>
      </CardContent>
    </Card>
  )
}
