
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area,
  LineChart,
  Line
} from "recharts"
import { 
  TrendingUp, 
  Clock, 
  Users, 
  Activity,
  ArrowUpRight
} from "lucide-react"

const orderData = [
  { name: "Mon", orders: 40, sales: 2400 },
  { name: "Tue", orders: 30, sales: 1398 },
  { name: "Wed", orders: 20, sales: 9800 },
  { name: "Thu", orders: 27, sales: 3908 },
  { name: "Fri", orders: 18, sales: 4800 },
  { name: "Sat", orders: 23, sales: 3800 },
  { name: "Sun", orders: 34, sales: 4300 },
]

const activityData = [
  { hour: "06:00", farmers: 10, consumers: 5 },
  { hour: "09:00", farmers: 45, consumers: 20 },
  { hour: "12:00", farmers: 30, consumers: 65 },
  { hour: "15:00", farmers: 25, consumers: 40 },
  { hour: "18:00", farmers: 60, consumers: 80 },
  { hour: "21:00", farmers: 15, consumers: 30 },
]

export default function AnalyticsPage() {
  return (
    <main className="p-6 lg:p-10 space-y-10">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">Platform Analytics</h2>
        <p className="text-slate-500 text-sm">Strategic performance mapping for marketplace dynamics.</p>
      </div>

      <div className="grid gap-8 grid-cols-1">
        {/* Section 1: Order Analytics */}
        <Card className="border-none shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg font-bold">Order Volume Trends</CardTitle>
              </div>
              <CardDescription>Daily transaction frequency across the platform.</CardDescription>
            </div>
            <div className="flex items-center gap-2 text-primary bg-primary/5 px-3 py-1 rounded-full">
              <ArrowUpRight className="h-3 w-3" />
              <span className="text-[10px] font-black uppercase">+12% Growth</span>
            </div>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={orderData}>
                <defs>
                  <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4fa0ff" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4fa0ff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                <Tooltip />
                <Area type="natural" dataKey="orders" stroke="#4fa0ff" fillOpacity={1} fill="url(#colorOrders)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Section 2: Farmers' Activity Times */}
          <Card className="border-none shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-green-600" />
                <CardTitle className="text-lg font-bold">Farmer Engagement Peaks</CardTitle>
              </div>
              <CardDescription>Time of day when farmers are most active updating inventory.</CardDescription>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <Tooltip />
                  <Bar dataKey="farmers" fill="#22c55e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Section 3: Consumers' Activity Times */}
          <Card className="border-none shadow-sm">
            <CardHeader>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-blue-600" />
                <CardTitle className="text-lg font-bold">Consumer Browsing Pulse</CardTitle>
              </div>
              <CardDescription>Peak hours for consumer browsing and order placement.</CardDescription>
            </CardHeader>
            <CardContent className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={activityData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} />
                  <Tooltip />
                  <Line type="monotone" dataKey="consumers" stroke="#3b82f6" strokeWidth={3} dot={{r: 4, fill: '#3b82f6'}} activeDot={{r: 8}} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  )
}
