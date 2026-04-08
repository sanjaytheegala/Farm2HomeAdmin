
"use client";

import './globals.css';
import { AdminHeader } from "@/components/layout/admin-header";
import { AdminSidebar } from "@/components/layout/admin-sidebar";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { FirebaseClientProvider, useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase/index";
import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, use } from "react";
import { Loader2, ShieldAlert } from "lucide-react";
import { doc } from "firebase/firestore";

function AuthGuard({ children }) {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const adminDocRef = useMemoFirebase(() =>
  user ? doc(firestore, "roles_admin", user.uid) : null,
  [firestore, user]
  );
  const { data: adminDoc, isLoading: isAdminLoading } = useDoc(adminDocRef);

  const router = useRouter();
  const pathname = usePathname();

  const isActuallyAdmin = !!adminDoc ||
  user?.email === 'eagletheegala@gmail.com' ||
  user?.uid === '9D6tcHS3AYRyez91BjcQHu0Bw5h2';

  useEffect(() => {
    if (!isUserLoading && !isAdminLoading) {
      if (!user && pathname !== "/login") {
        router.push("/login");
      } else if (user && !isActuallyAdmin && pathname !== "/login") {
        router.push("/login");
      }
    }
  }, [user, isUserLoading, isAdminLoading, isActuallyAdmin, router, pathname]);

  if (isUserLoading || isAdminLoading) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-slate-50 dark:bg-background gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400 dark:text-muted-foreground">Initializing Protocol...</p>
      </div>);
  }

  if (user && !isActuallyAdmin && pathname !== "/login") {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-white dark:bg-background p-6 text-center">
        <div className="mb-6 p-4 rounded-full bg-red-50 dark:bg-red-900/10">
          <ShieldAlert className="h-12 w-12 text-red-500" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-foreground mb-2">403: Forbidden Access</h1>
        <p className="text-slate-500 dark:text-muted-foreground max-w-sm mb-8">This workstation is restricted to authorized personnel only.</p>
        <button
          onClick={() => router.push("/login")}
          className="px-8 py-3 bg-slate-900 dark:bg-sidebar-accent dark:text-white text-white rounded-xl font-bold text-sm shadow-xl">
          Return to Login
        </button>
      </div>);
  }

  if (!user && pathname !== "/login") return null;
  if (pathname === "/login") return <>{children}</>;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-slate-50 dark:bg-background overflow-hidden">
        {/* Sidebar: hidden on mobile, visible on md+ */}
        <div className="hidden md:flex">
          <AdminSidebar />
        </div>

        <SidebarInset className="relative flex flex-col flex-1 bg-background min-w-0">
          <AdminHeader />
          {/* Extra bottom padding on mobile so content doesn't hide behind bottom nav */}
          <div className="flex-1 overflow-y-auto pb-16 md:pb-0">
            {children}
          </div>
        </SidebarInset>
      </div>

      {/* Bottom nav: visible only on mobile */}
      <div className="md:hidden">
        <MobileBottomNav />
      </div>
    </SidebarProvider>
  );
}

export default function RootLayout({
  children,
  params: paramsPromise
}) {
  const params = use(paramsPromise);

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