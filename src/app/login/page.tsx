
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
import { Loader2, AlertCircle, Leaf } from "lucide-react"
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
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-[#f9fafb] p-4 overflow-hidden font-body">
      {/* Decorative background elements for a more sophisticated look */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px] animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-secondary/5 rounded-full blur-[120px] animate-pulse delay-1000" />
      
      <Card className="w-full max-w-[420px] bg-white shadow-[0_20px_50px_rgba(0,0,0,0.05)] border-slate-100 rounded-2xl overflow-hidden py-12 z-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
        <div className="flex flex-col items-center mb-8">
           <div className="p-3 bg-primary/10 rounded-2xl text-primary mb-4">
             <Leaf className="h-8 w-8" />
           </div>
           <h1 className="text-xl font-headline font-bold text-slate-800 tracking-tight">Admin Portal</h1>
        </div>

        <CardContent className="px-10">
          {error && (
            <Alert variant="destructive" className="mb-6 py-2 px-3 border-none bg-destructive/10 text-destructive rounded-xl flex items-center gap-2">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs font-semibold">{error}</AlertDescription>
            </Alert>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label 
                htmlFor="email" 
                className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block ml-1"
              >
                Email
              </Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="admin@farm2home.com"
                required 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-12 border-slate-200 focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary rounded-xl bg-slate-50/50 transition-all duration-300 shadow-none placeholder:text-slate-400"
              />
            </div>
            
            <div className="space-y-2">
              <Label 
                htmlFor="password" 
                className="text-[11px] font-bold text-slate-500 uppercase tracking-widest block ml-1"
              >
                Password
              </Label>
              <Input 
                id="password" 
                type="password" 
                placeholder="••••••••"
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 border-slate-200 focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary rounded-xl bg-slate-50/50 transition-all duration-300 shadow-none placeholder:text-slate-400"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full bg-primary hover:bg-primary/90 text-white h-12 rounded-xl font-bold text-sm transition-all duration-300 mt-4 shadow-lg shadow-primary/10 hover:shadow-primary/20 active:scale-[0.98]" 
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Signing in...</span>
                </div>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
