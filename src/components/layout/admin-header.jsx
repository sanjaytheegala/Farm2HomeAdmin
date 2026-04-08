"use client";

import { useState, useEffect, useRef } from "react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { useAuth, useUser } from "@/firebase/index";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { Sun, Moon, LogOut, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";

export function AdminHeader() {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { user } = useUser();
  const auth = useAuth();
  const router = useRouter();
  
  const canvasRef = useRef(null);
  const thumbRef = useRef(null);
  const animating = useRef(false);

  useEffect(() => {
    setMounted(true);
    const isDarkMode = document.documentElement.classList.contains("dark");
    setIsDark(isDarkMode);
  }, []);

  const handleLogout = async () => {
     setIsLoggingOut(true);
     try {
       await signOut(auth);
       toast({ title: "Session Terminated", description: "You have been securely logged out." });
       router.push("/login");
     } catch (err) {
       console.error("Logout error:", err);
       toast({ title: "Logout Error", description: "Failed to end session properly.", variant: "destructive" });
     } finally {
       setIsLoggingOut(false);
     }
  };

  const startAnimation = (nextDark) => {
    if (animating.current) return;
    const canvas = canvasRef.current;
    const thumb = thumbRef.current;
    if (!canvas || !thumb) {
      if (nextDark) document.documentElement.classList.add("dark");
      else document.documentElement.classList.remove("dark");
      setIsDark(nextDark);
      localStorage.setItem("darkMode", nextDark.toString());
      return;
    }
    animating.current = true;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const oldColor = isDark ? "#0f1117" : "#ffffff";
    if (nextDark) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
    setIsDark(nextDark);
    localStorage.setItem("darkMode", nextDark.toString());
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const maxRadius = Math.hypot(canvas.width, canvas.height);
    const rect = thumb.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    let radius = 0;
    const SPEED = 2800;
    let lastTime = null;
    function step(timestamp) {
      if (lastTime === null) lastTime = timestamp;
      const delta = (timestamp - lastTime) / 1000;
      lastTime = timestamp;
      radius += SPEED * delta;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = oldColor;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(centerX, centerY, Math.max(0, radius), 0, Math.PI * 2);
      ctx.fill();
      if (radius < maxRadius) {
        requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        animating.current = false;
      }
    }
    requestAnimationFrame(step);
  };

  const handleToggleTheme = () => {
    startAnimation(!isDark);
  };

  return (
    <>
      <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-[50]" />
      <header className="sticky top-0 flex h-16 w-full items-center justify-between border-b border-slate-200 dark:border-[#2a3147] bg-white dark:bg-[#161b27] px-6 z-40 transition-none">
        <div className="flex items-center gap-4">
          <SidebarTrigger className="text-slate-400 dark:text-[#a8b3cf] hover:bg-slate-50 dark:hover:bg-accent transition-colors" />
          <div className="h-4 w-px bg-slate-200 dark:bg-[#2a3147]" />
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-muted-foreground/40 hidden sm:block">
            Dashboard System <span className="text-primary opacity-100">Live</span>
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          {mounted && (
            <div
              onClick={handleToggleTheme}
              ref={thumbRef}
              className={cn(
                "w-[52px] h-[26px] rounded-full relative cursor-pointer flex items-center p-1 transition-colors duration-300 outline-none z-[60] border border-slate-100 dark:border-[#2a3147]",
                isDark ? "bg-[#2a3147]" : "bg-slate-100 shadow-inner"
              )}
              role="switch"
              aria-checked={isDark}
              aria-label="Toggle dark mode"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); handleToggleTheme(); } }}
            >
              <div
                className={cn(
                  "w-[18px] h-[18px] rounded-full flex items-center justify-center transition-transform duration-300 shadow-sm",
                  isDark ? "translate-x-[24px] bg-[#0f1117]" : "translate-x-0 bg-white"
                )}
              >
                {isDark ? (<Moon className="h-[10px] w-[10px] text-yellow-400 fill-yellow-400" />) : (<Sun className="h-[10px] w-[10px] text-orange-400 fill-orange-400" />)}
              </div>
            </div>
          )}

          <div className="h-4 w-px bg-slate-200 dark:bg-[#2a3147]" />

          {user ? (
             <div className="flex items-center gap-3">
                <div className="text-right hidden sm:block">
                  <p className="text-sm font-bold text-slate-900 dark:text-foreground leading-none">{user.email.split('@')[0]}</p>
                </div>
                <Button 
                   variant="ghost" 
                   size="icon" 
                   onClick={handleLogout}
                   disabled={isLoggingOut}
                   className="h-9 w-9 rounded-xl hover:bg-red-50 dark:hover:bg-red-500/10 text-slate-400 hover:text-red-500 transition-all active:scale-90"
                >
                  {isLoggingOut ? <Loader2 className="h-4 w-4 animate-spin text-red-500" /> : <LogOut className="h-4 w-4" />}
                </Button>
             </div>
          ) : null}
        </div>
      </header>
    </>
  );
}