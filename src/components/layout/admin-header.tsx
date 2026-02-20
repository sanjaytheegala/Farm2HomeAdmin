
"use client"

import { useState, useEffect, useRef } from "react"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { useAuth } from "@/firebase/index"
import { signOut } from "firebase/auth"
import { Button } from "@/components/ui/button"
import { LogOut, Sun, Moon } from "lucide-react"
import { cn } from "@/lib/utils"

export function AdminHeader() {
  const auth = useAuth()
  const [isDark, setIsDark] = useState(false)
  const [mounted, setMounted] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const thumbRef = useRef<HTMLDivElement>(null)
  const animating = useRef(false)

  useEffect(() => {
    setMounted(true)
    const isDarkMode = document.documentElement.classList.contains("dark")
    setIsDark(isDarkMode)
  }, [])

  const startAnimation = (nextDark: boolean) => {
    // Prevent multiple concurrent animations which causes state reversion and visual glitches
    if (animating.current) return

    const canvas = canvasRef.current
    const thumb = thumbRef.current
    
    // Fallback if canvas or toggle thumb are not accessible
    if (!canvas || !thumb) {
      if (nextDark) document.documentElement.classList.add("dark")
      else document.documentElement.classList.remove("dark")
      setIsDark(nextDark)
      localStorage.setItem("darkMode", nextDark.toString())
      return
    }

    animating.current = true
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Sync canvas size to viewport
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
    const maxRadius = Math.hypot(canvas.width, canvas.height)
    
    // Set center of animation to the toggle button
    const rect = thumb.getBoundingClientRect()
    const center = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    }

    // Capture the color we are transitioning FROM
    // These values match the background variables in globals.css
    const oldColor = isDark ? "#0f1117" : "#f8fafc" 
    
    // Apply the NEW theme state and DOM class immediately at the start
    // This renders the new theme UNDER the canvas overlay
    if (nextDark) document.documentElement.classList.add("dark")
    else document.documentElement.classList.remove("dark")
    setIsDark(nextDark)
    localStorage.setItem("darkMode", nextDark.toString())

    let radius = 0
    const SPEED = 1600 
    let lastTime: number | null = null

    function step(timestamp: number) {
      if (lastTime === null) lastTime = timestamp
      const delta = (timestamp - lastTime) / 1000
      lastTime = timestamp

      radius += SPEED * delta

      // 1. Fill canvas with the OLD theme color
      ctx.globalCompositeOperation = "source-over"
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.fillStyle = oldColor
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // 2. Cut a growing circular hole to reveal the NEW theme underneath
      ctx.globalCompositeOperation = "destination-out"
      ctx.beginPath()
      ctx.arc(center.x, center.y, radius, 0, Math.PI * 2)
      ctx.fill()

      // 3. Reset operation mode for safety
      ctx.globalCompositeOperation = "source-over"

      if (radius < maxRadius) {
        requestAnimationFrame(step)
      } else {
        // Animation finished: clear the overlay canvas to reveal the full page
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        animating.current = false
      }
    }

    requestAnimationFrame(step)
  }

  const handleToggle = () => {
    startAnimation(!isDark)
  }

  return (
    <>
      <canvas 
        ref={canvasRef} 
        className="fixed inset-0 pointer-events-none z-50" 
      />
      <header className="sticky top-0 z-[60] flex h-16 w-full items-center justify-between border-b border-slate-200 dark:border-[#2a3147] bg-white/80 dark:bg-[#161b27]/80 backdrop-blur-md px-6 transition-colors">
        <div className="flex items-center gap-4">
          <SidebarTrigger className="text-slate-400 hover:bg-slate-50 dark:hover:bg-[#1e2435] transition-colors" />
        </div>
        
        <div className="flex items-center gap-4">
          {mounted && (
            <div
              onClick={handleToggle}
              className={cn(
                "w-[56px] h-[28px] rounded-full relative cursor-pointer flex items-center p-1 transition-colors duration-300 outline-none",
                isDark ? "bg-[#2a3147]" : "bg-slate-200"
              )}
              role="switch"
              aria-checked={isDark}
              aria-label="Toggle dark mode"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault()
                  handleToggle()
                }
              }}
            >
              <div 
                ref={thumbRef}
                className={cn(
                  "w-5 h-5 rounded-full flex items-center justify-center transition-transform duration-300 shadow-sm",
                  isDark ? "translate-x-[26px] bg-[#0f1117]" : "translate-x-0 bg-white"
                )}
              >
                {isDark ? (
                  <Moon className="h-3 w-3 text-yellow-400 fill-yellow-400" />
                ) : (
                  <Sun className="h-3 w-3 text-orange-400 fill-orange-400" />
                )}
              </div>
            </div>
          )}

          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2 border-slate-200 dark:border-[#2a3147] text-slate-600 dark:text-[#a8b3cf] hover:bg-slate-50 dark:hover:bg-[#1e2435] rounded-lg"
            onClick={() => signOut(auth)}
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sign Out</span>
          </Button>
        </div>
      </header>
    </>
  )
}
