
"use client"

import { useState, useEffect } from "react"
import { useAuth, useUser } from "@/firebase/index"
import { initiateEmailSignIn } from "@/firebase/non-blocking-login"
import { signOut } from "firebase/auth"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

const ADMIN_EMAIL = "eagletheegala@gmail.com"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const auth = useAuth()
  const { user, isUserLoading } = useUser()
  const router = useRouter()

  useEffect(() => {
    if (!isUserLoading && user) {
      if (user.email === ADMIN_EMAIL) {
        router.push("/")
      } else {
        setError("Access Denied: You do not have administrator privileges.")
        signOut(auth)
      }
    }
  }, [user, isUserLoading, router, auth])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (email !== ADMIN_EMAIL) {
      setError("Unauthorized email address.")
      return
    }

    setIsSubmitting(true)
    initiateEmailSignIn(auth, email, password)
    
    // Auth listener in useEffect handles redirection
    setTimeout(() => setIsSubmitting(false), 2000)
  }

  if (isUserLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#f8f9fa]">
        <Loader2 className="h-10 w-10 animate-spin text-[#4CAF50]" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8f9fa] p-4 font-body">
      <Card className="w-full max-w-[380px] bg-white shadow-sm border-[#eee] rounded-xl overflow-hidden py-10">
        <CardContent className="px-10">
          {error && (
            <Alert variant="destructive" className="mb-6 py-2 px-3 border-none bg-destructive/10 text-destructive rounded-md flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs font-medium">{error}</AlertDescription>
            </Alert>
          )}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-1.5">
              <Label 
                htmlFor="email" 
                className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block"
              >
                Email
              </Label>
              <Input 
                id="email" 
                type="email" 
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 border-[#ddd] focus-visible:ring-1 focus-visible:ring-[#4CAF50] focus-visible:border-[#4CAF50] rounded-md bg-white transition-all shadow-none"
              />
            </div>
            <div className="space-y-1.5">
              <Label 
                htmlFor="password" 
                className="text-[11px] font-bold text-slate-600 uppercase tracking-wider block"
              >
                Password
              </Label>
              <Input 
                id="password" 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 border-[#ddd] focus-visible:ring-1 focus-visible:ring-[#4CAF50] focus-visible:border-[#4CAF50] rounded-md bg-white transition-all shadow-none"
              />
            </div>
            <Button 
              type="submit" 
              className="w-full bg-[#2e7d32] hover:bg-[#1b5e20] text-white h-12 rounded-md font-semibold text-sm transition-all duration-200 mt-2 shadow-sm border-none" 
              disabled={isSubmitting}
            >
              {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Sign In"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
