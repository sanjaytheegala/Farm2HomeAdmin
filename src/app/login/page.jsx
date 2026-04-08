"use client";

import { useState } from "react";
import { useAuth } from "@/firebase/index";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Lock, Mail, ShieldAlert } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const ALLOWED_ADMIN = "eagletheegala@gmail.com";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const auth = useAuth();
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) return;

    if (email !== ALLOWED_ADMIN) {
      toast({
        title: "Unauthorized Access",
        description: "This dashboard is restricted to authorized admins.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({
        title: "Access Granted",
        description: "Welcome back, Admin.",
      });
      router.push("/");
    } catch (error) {
      console.error("Login failed:", error);
      toast({
        title: "Authentication Failed",
        description: error.message || "Invalid credentials. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-slate-50 dark:bg-[#0f1117] p-4 font-sans border-none">
      <div className="absolute inset-0 bg-grid-slate-200/50 [mask-image:linear-gradient(0deg,#fff,rgba(255,255,255,0.6))] dark:bg-grid-white/[0.02] dark:[mask-image:linear-gradient(0deg,rgba(15,17,23,0.8),rgba(15,17,23,0.2))]" />
      
      <Card className="relative w-full max-w-md border-none shadow-2xl bg-white dark:bg-[#161b27] overflow-hidden rounded-[2rem] animate-in fade-in zoom-in duration-500">
        <div className="absolute top-0 right-0 p-8 opacity-5">
           <ShieldAlert size={120} className="text-primary" />
        </div>
        
        <CardHeader className="space-y-2 pb-8 pt-10 px-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-primary/20 mb-4 transition-transform hover:rotate-12">
            <Lock className="h-6 w-6" />
          </div>
          <CardTitle className="text-3xl font-black text-center tracking-tight text-slate-900 dark:text-white uppercase italic">
            Farm2Home <span className="text-primary not-italic">Admin</span>
          </CardTitle>
          <CardDescription className="text-center font-bold text-[10px] uppercase tracking-[0.3em] text-slate-400 dark:text-muted-foreground/40">
            Admin Access Protocol
          </CardDescription>
        </CardHeader>
        
        <form onSubmit={handleLogin}>
          <CardContent className="space-y-6 px-10">
            <div className="space-y-2 group">
              <Label htmlFor="email" className="text-[10px] uppercase font-black tracking-widest text-slate-500 dark:text-muted-foreground transition-colors group-focus-within:text-primary pl-1">Email Terminal</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 dark:text-muted-foreground/30 transition-colors group-focus-within:text-primary" />
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="admin@farm2home.com"
                  className="pl-10 h-14 rounded-2xl bg-slate-50 dark:bg-[#202635] border-none focus-visible:ring-2 focus-visible:ring-primary/30 transition-all font-medium"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>
            
            <div className="space-y-2 group">
              <Label htmlFor="password" className="text-[10px] uppercase font-black tracking-widest text-slate-500 dark:text-muted-foreground transition-colors group-focus-within:text-primary pl-1">Secure Key</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-300 dark:text-muted-foreground/30 transition-colors group-focus-within:text-primary" />
                <Input 
                  id="password" 
                  type="password" 
                  placeholder="••••••••"
                  className="pl-10 h-14 rounded-2xl bg-slate-50 dark:bg-[#202635] border-none focus-visible:ring-2 focus-visible:ring-primary/30 transition-all font-medium"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>
          </CardContent>
          
          <CardFooter className="pt-6 pb-10 px-10">
            <Button 
              type="submit" 
              className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-primary/20 active:scale-95 transition-all disabled:opacity-70"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying Session...</span>
                </div>
              ) : (
                "Authorize Entry"
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
      
      <div className="absolute bottom-10 text-center">
         <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest opacity-30">
           System.Version_2.4 // Protected by Global Admin Protocol
         </p>
      </div>
    </div>
  );
}
