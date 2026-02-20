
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
    if (animating.current) return

    const canvas = canvasRef.current
    const thumb = thumbRef.current
    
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

    // Determine the color of the theme we are LEAVING
    // Light bg is #f8fafc, Dark bg is #0f1117
    const oldColor = nextDark ? "#f8fafc" : "#0f1117"
    
    // Apply new theme INSTANTLY to the page underneath
    if (nextDark) document.documentElement.classList.add("dark")
    else document.documentElement.classList.remove("dark")
    
    setIsDark(nextDark)
    localStorage.setItem("darkMode", nextDark.toString())

    // Prepare canvas
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight
    const maxRadius = Math.hypot(canvas.width, canvas.height)
    
    const rect = thumb.getBoundingClientRect()
    const center = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    }

    let radius = 0
    const SPEED = 1800 
    let lastTime: number | null = null

    function step(timestamp: number) {
      if (lastTime === null) lastTime = timestamp
      const delta = (timestamp - lastTime) / 1000
      lastTime = timestamp

      radius += SPEED * delta

      // 1. Fill entire canvas with OLD theme color
      ctx.globalCompositeOperation = "source-over"
      ctx.fillStyle = oldColor
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // 2. Cut an expanding circular hole to reveal NEW page
      ctx.globalCompositeOperation = "destination-out"
      ctx.beginPath()
      ctx.arc(center.x, center.y, radius, 0, Math.PI * 2)
      ctx.fill()

      // Reset for safety
      ctx.globalCompositeOperation = "source-over"

      if (radius < maxRadius) {
        requestAnimationFrame(step)
      } else {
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
        className="fixed inset-0 pointer-events-none z-[60]" 
      />
      <header className="sticky top-0 flex h-16 w-full items-center justify-between border-b border-slate-200 dark:border-[#2a3147] bg-white dark:bg-[#161b27] px-6 z-40">
        <div className="flex items-center gap-4">
          <SidebarTrigger className="text-slate-400 dark:text-[#a8b3cf] hover:bg-slate-50 dark:hover:bg-accent transition-colors" />
        </div>
        
        <div className="flex items-center gap-4">
          {mounted && (
            <div
              onClick={handleToggle}
              className={cn(
                "w-[56px] h-[28px] rounded-full relative cursor-pointer flex items-center p-1 transition-colors duration-300 outline-none z-[70]",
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
            className="gap-2 border-slate-200 dark:border-[#2a3147] text-slate-600 dark:text-[#a8b3cf] hover:bg-slate-50 dark:hover:bg-accent rounded-lg"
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
