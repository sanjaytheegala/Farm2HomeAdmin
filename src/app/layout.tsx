import type { Metadata } from 'next';
import './globals.css';
import { AdminHeader } from "@/components/layout/admin-header"
import { AdminSidebar } from "@/components/layout/admin-sidebar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Footer } from "@/components/layout/footer"
import { FirebaseClientProvider } from "@/firebase/index"

export const metadata: Metadata = {
  title: 'Farm2Home Admin Panel',
  description: 'Modern agricultural management dashboard',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <FirebaseClientProvider>
          <SidebarProvider>
            <div className="flex min-h-screen w-full bg-background overflow-hidden">
              <AdminSidebar />
              <SidebarInset className="relative">
                <AdminHeader />
                <div className="flex-1 animate-in fade-in slide-in-from-bottom-2 duration-500 ease-out">
                  {children}
                </div>
                <Footer />
              </SidebarInset>
            </div>
          </SidebarProvider>
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
