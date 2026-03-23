"use client";

import { collection } from "firebase/firestore";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase/index";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  TrendingUp,
  Activity,
  Loader2 } from
"lucide-react";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { generateAnalyticsAction } from "./actions";

export default function DashboardPage() {
  const firestore = useFirestore();

  const usersQuery = useMemoFirebase(() => collection(firestore, "users"), [firestore]);
  const cropsQuery = useMemoFirebase(() => collection(firestore, "crops"), [firestore]);
  const ordersQuery = useMemoFirebase(() => collection(firestore, "orders"), [firestore]);

  const { data: users } = useCollection(usersQuery);
  const { data: crops } = useCollection(cropsQuery);
  const { data: orders } = useCollection(ordersQuery);

  const [insight, setInsight] = useState(null);
  const [loadingInsights, setLoadingInsights] = useState(false);

  const handleGenerateInsights = async () => {
    if (!orders || !users) return;
    setLoadingInsights(true);
    try {
      // Pass a subset of clean mapped data to bypass Next.js Server Action object restrictions
      const safeOrders = orders.slice(0, 50).map((o) => ({
        id: o.id,
        totalAmount: o.totalAmount || 0,
        status: o.status || 'Unknown',
        cropName: o.cropName || 'Multiple Items'
      }));
      const safeUsers = users.slice(0, 50).map((u) => ({
        id: u.id,
        role: u.role,
        district: u.district || 'Unknown'
      }));
      const result = await generateAnalyticsAction(safeOrders, safeUsers);
      setInsight(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingInsights(false);
    }
  };

  const farmerCount = (users || []).filter((u) => u.role?.toLowerCase() === "farmer").length;
  const consumerCount = (users || []).filter((u) => u.role?.toLowerCase() === "consumer").length;
  const cropCount = (crops || []).length;
  const orderCount = (orders || []).length;

  const stats = [
  { title: "Active Farmers", value: farmerCount, href: "/users" },
  { title: "Active Consumers", value: consumerCount, href: "/users?role=consumer" },
  { title: "Available Crops", value: cropCount, href: "/crops" },
  { title: "Total Orders", value: orderCount, href: "/orders" }];


  return (
    <main className="p-6 lg:p-10 space-y-8 animate-in fade-in duration-500">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-foreground">Dashboard Overview</h2>
        <p className="text-slate-500 dark:text-muted-foreground text-sm">Real-time statistics for the Farm2Home marketplace.</p>
      </div>

      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) =>
        <Link key={stat.title} href={stat.href} className="block transition-transform active:scale-95">
            <Card className="border border-green-200 dark:border-green-900/50 shadow-sm bg-white dark:bg-card overflow-hidden group hover:shadow-md hover:border-primary/30 transition-all cursor-pointer h-full">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="space-y-1">
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-muted-foreground group-hover:text-primary transition-colors">{stat.title}</p>
                  </div>
                </div>
                <div className="text-3xl font-black text-slate-900 dark:text-foreground">{stat.value}</div>
              </CardContent>
            </Card>
          </Link>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-none shadow-sm bg-white dark:bg-card">
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              <CardTitle className="text-lg font-bold text-slate-900 dark:text-foreground">Market Sentiment</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {insight ?
            <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-primary">Summary</h4>
                  <p className="text-sm text-slate-800 dark:text-slate-200 mt-1">{insight.summary}</p>
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-primary">Prediction</h4>
                  <p className="text-sm text-slate-800 dark:text-slate-200 mt-1">{insight.prediction}</p>
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-primary">Recommendation</h4>
                  <p className="text-sm text-slate-800 dark:text-slate-200 mt-1">{insight.recommendation}</p>
                </div>
                <Button variant="outline" className="w-full mt-2" onClick={handleGenerateInsights} disabled={loadingInsights}>
                  {loadingInsights ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <TrendingUp className="h-4 w-4 mr-2" />}
                  Refresh Insights
                </Button>
              </div> :

            <div className="h-64 flex flex-col items-center justify-center text-slate-400 dark:text-muted-foreground bg-slate-50 dark:bg-muted rounded-xl border-2 border-dashed dark:border-border p-6 text-center">
                <Activity className="h-8 w-8 mb-4 opacity-20" />
                <p className="text-sm mb-4">AI can analyze your recent sales and users to generate market insights.</p>
                <Button onClick={handleGenerateInsights} disabled={loadingInsights}>
                  {loadingInsights ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <TrendingUp className="h-4 w-4 mr-2" />}
                  Generate Insights
                </Button>
              </div>
            }
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-white dark:bg-card">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" />
                <CardTitle className="text-lg font-bold text-slate-900 dark:text-foreground">Recent Platform Activity</CardTitle>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {(orders || []).slice(0, 4).map((order) =>
            <div key={order.id} className="flex items-start gap-4 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-muted transition-colors">
                <div className="h-2 w-2 mt-2 rounded-full bg-primary shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-slate-900 dark:text-foreground leading-none">
                    New order confirmed (₹{order.totalAmount?.toLocaleString() || 0})
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-muted-foreground mt-1">
                    Order ID: #{order.id?.slice(0, 8).toUpperCase()} • {order.orderDate ? new Date(order.orderDate).toLocaleDateString() : 'Recent'}
                  </p>
                </div>
                <Badge variant="outline" className="capitalize text-[10px] py-0 h-5">
                  {order.status || 'Pending'}
                </Badge>
              </div>
            )}
            {orders && orders.length === 0 &&
            <div className="p-4 text-center text-sm text-slate-500 italic">No recent activity.</div>
            }
          </CardContent>
        </Card>
      </div>
    </main>);

}