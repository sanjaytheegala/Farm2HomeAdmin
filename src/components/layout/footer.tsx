"use client"

import { useState, useEffect } from "react"

export function Footer() {
  const [year, setYear] = useState<number | null>(null)

  useEffect(() => {
    // Only set the year on the client after hydration
    setYear(new Date().getFullYear())
  }, [])

  return (
    <footer className="border-t bg-muted/20 p-6 text-center text-xs text-muted-foreground">
      © {year ?? "..."} Farm2Home Agriculture Platform Admin. Built with sustainability in mind.
    </footer>
  )
}