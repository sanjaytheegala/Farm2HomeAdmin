"use client";

import './globals.css';
import { AdminHeader } from "@/components/layout/admin-header";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { FirebaseClientProvider, useUser, useFirestore, useDoc, useMemoFirebase, useAuth } from "@/firebase/index";
import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Loader2, ShieldAlert, Lock } from "lucide-react";
import { doc } from "firebase/firestore";

const ALLOWED_ADMIN = "eagletheegala@gmail.com";

function AuthGuard({ children }) {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const pathname = usePathname();

  const userDocRef = useMemoFirebase(() => user ? doc(firestore, "users", user.uid) : null, [user, firestore]);
  const { data: userData, isLoading: isDocLoading } = useDoc(userDocRef);

  useEffect(() => {
    if (isUserLoading) return;

    if (!user && pathname !== "/login") {
      router.push("/login");
      return;
    }

    if (user && user.email !== ALLOWED_ADMIN && pathname !== "/login") {
       router.push("/login");
       return;
    }

    if (user && user.email === ALLOWED_ADMIN && pathname === "/login") {
      router.push("/");
    }
  }, [user, isUserLoading, pathname, router]);

  if (isUserLoading || (user && isDocLoading)) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-slate-50 dark:bg-[#0f1117] gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-400 dark:text-muted-foreground animate-pulse pl-1">
          Synchronizing Security Layer
        </p>
      </div>
    );
  }

  // Account Hold Check - Enforced Platform Wide
  if (user && userData?.status === 'on_hold') {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-white dark:bg-[#0f1117] p-8 text-center animate-in zoom-in-95 duration-500">
        <div className="relative mb-8">
          <div className="absolute inset-0 bg-red-400/20 blur-3xl rounded-full" />
          <div className="relative h-24 w-24 rounded-tr-[2rem] rounded-bl-[2rem] bg-red-50 dark:bg-red-500/10 flex items-center justify-center border border-red-100 dark:border-red-500/20">
            <Lock className="h-10 w-10 text-red-500" />
          </div>
        </div>
        <h2 className="text-2xl font-black uppercase tracking-tight text-slate-900 dark:text-white mb-2 italic">Access Restricted</h2>
        <p className="max-w-md text-slate-500 dark:text-muted-foreground font-bold text-sm uppercase tracking-wide leading-relaxed">
          Your account is on hold by Admin. <br/>
          Please contact support to resolve this protocol.
        </p>
        <Button 
          variant="ghost" 
          className="mt-12 text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 hover:text-red-500 transition-colors"
          onClick={() => {
            auth.signOut();
          }}>
          Disconnect Session
        </Button>
      </div>
    );
  }

  if (pathname === "/login") {
    return children;
  }

  if (user && user.email !== ALLOWED_ADMIN) {
    return null; 
  }

  if (!user) {
    return null;
  }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-slate-50 dark:bg-[#0f1117] overflow-hidden font-sans">
        <div className="hidden md:flex">
          <AdminSidebar />
        </div>

        <SidebarInset className="relative flex flex-col flex-1 bg-background min-w-0 transition-opacity duration-300">
          <AdminHeader />
          <div className="flex-1 overflow-y-auto pb-16 md:pb-0">
            {children}
          </div>
        </SidebarInset>
      </div>

      <div className="md:hidden">
        <MobileBottomNav />
      </div>
    </SidebarProvider>
  );
}

export default function RootLayout({
  children
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
        <script dangerouslySetInnerHTML={{
          __html: `
            (function () {
              var saved = localStorage.getItem("darkMode");
              var prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
              if (saved === "true" || (saved === null && prefersDark)) {
                document.documentElement.classList.add("dark");
              }
            })();
          `
        }} />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        <FirebaseClientProvider>
          <AuthGuard>
            {children}
          </AuthGuard>
        </FirebaseClientProvider>
      </body>
    </html>);
}