"use client";

import { collection, doc } from "firebase/firestore";
import { useFirestore, useCollection, useMemoFirebase, useDoc } from "@/firebase/index";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, ShieldCheck, ShieldAlert, Fingerprint } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { useUser } from "@/firebase/index";

export default function DashboardPage() {
  const firestore = useFirestore();
  const { user } = useUser();

  const usersQuery = useMemoFirebase(() => collection(firestore, "users"), [firestore]);
  const cropsQuery = useMemoFirebase(() => collection(firestore, "crops"), [firestore]);
  const ordersQuery = useMemoFirebase(() => collection(firestore, "orders"), [firestore]);

  const { data: users, error: usersError } = useCollection(usersQuery);
  const { data: crops } = useCollection(cropsQuery);
  const { data: orders } = useCollection(ordersQuery);

  // Diagnostic sub-collection check
  const adminDocQuery = useMemoFirebase(() => 
    user ? doc(firestore, "roles_admin", user.uid) : null
  , [firestore, user]);
  const { data: adminRoleDoc, error: adminError } = useDoc(adminDocQuery);

  const farmerCount = (users || []).filter((u) => u.role?.toLowerCase() === "farmer").length;
  const consumerCount = (users || []).filter((u) => u.role?.toLowerCase() === "consumer").length;
  const cropCount = (crops || []).length;
  const orderCount = (orders || []).length;

  const stats = [
    { title: "Active Farmers", value: farmerCount, href: "/users" },
    { title: "Active Consumers", value: consumerCount, href: "/users?role=consumer" },
    { title: "Available Crops", value: cropCount, href: "/crops" },
    { title: "Total Orders", value: orderCount, href: "/orders" },
  ];

  const hasPermissionError = usersError?.code === "permission-denied" || adminError?.code === "permission-denied";

  return (
    <main className="p-6 lg:p-10 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-foreground">Dashboard Overview</h2>
          <p className="text-slate-500 dark:text-muted-foreground text-sm">Real-time statistics for the Farm2Home marketplace.</p>
        </div>
      </div>

      {hasPermissionError && (
        <Card className="border-none bg-red-50 dark:bg-red-500/5 p-6 rounded-3xl animate-in slide-in-from-top duration-700">
           <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="h-16 w-16 bg-red-500 rounded-3xl flex items-center justify-center shadow-lg shadow-red-500/20">
                 <ShieldAlert className="h-8 w-8 text-white" />
              </div>
              <div className="flex-1 text-center md:text-left space-y-2">
                 <h3 className="text-lg font-black uppercase tracking-tight text-red-900 dark:text-red-400">Database Entry Blocked</h3>
                 <p className="text-sm text-red-700/70 dark:text-red-300 font-medium">
                   Your authentication is active, but your unique ID is not authorized in the database security layer. 
                   Counts will remain at zero until your UID is correctly added to the <code className="bg-red-200/40 dark:bg-red-900/40 px-1 rounded">roles_admin</code> collection.
                 </p>
              </div>
              <div className="bg-white dark:bg-red-900/10 p-4 rounded-2xl border border-red-100 dark:border-red-900/20 space-y-2 w-full md:w-auto">
                 <div className="flex items-center gap-2 text-[10px] uppercase font-black text-red-400 tracking-widest leading-none">
                    <Fingerprint size={12} /> Your Protocol UID
                 </div>
                 <p className="text-xs font-mono font-bold break-all text-red-900 dark:text-red-300 select-all border-b border-dashed border-red-200 dark:border-red-800 pb-1 cursor-copy" title="Click to copy UID">
                    {user?.uid}
                 </p>
              </div>
           </div>
        </Card>
      )}

      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Link key={stat.title} href={stat.href} className="block transition-transform active:scale-95">
            <Card className="border border-green-200 dark:border-green-900/50 shadow-sm bg-white dark:bg-card overflow-hidden group hover:shadow-md hover:border-primary/30 transition-all cursor-pointer h-full">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="space-y-1">
                    <p className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-muted-foreground group-hover:text-primary transition-colors">{stat.title}</p>
                  </div>
                </div>
                <div className="text-3xl font-black text-slate-900 dark:text-foreground">{hasPermissionError ? "---" : stat.value}</div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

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
          {(orders || []).slice(0, 4).map((order) => (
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
          ))}
          {(!orders || orders.length === 0) && (
            <div className="p-4 text-center text-sm text-slate-500 italic">No recent activity detected.</div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}