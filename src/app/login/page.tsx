'use client';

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
    initiateEmailSignIn(auth, email, password, (err) => {
      setIsSubmitting(false)
      if (err.code === 'auth/invalid-credential' || err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password') {
        setError("Invalid credentials. Please check your email and password.")
      } else if (err.code === 'auth/too-many-requests') {
        setError("Too many failed attempts. Please try again later.")
      } else {
        setError("An error occurred during sign in. Please try again.")
      }
    })
  }

  if (isUserLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#f8fafc]">
        <Loader2 className="h-10 w-10 animate-spin text-[#4c1d95]" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] p-4 font-body">
      <Card className="w-full max-w-[340px] bg-gradient-to-b from-[#8b5cf6] to-[#4c1d95] border-none shadow-2xl rounded-tr-[2.5rem] rounded-bl-[2.5rem] rounded-tl-none rounded-br-none overflow-hidden py-8 animate-in fade-in zoom-in-95 duration-500">
        <CardContent className="px-8">
          {error && (
            <Alert variant="destructive" className="mb-4 py-2 px-3 border-none bg-white/20 text-white rounded-lg flex items-center gap-2">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <AlertDescription className="text-[10px] font-semibold leading-tight">{error}</AlertDescription>
            </Alert>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label 
                htmlFor="email" 
                className="text-[10px] font-bold text-white/90 uppercase tracking-[0.1em] ml-0.5"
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
                className="h-10 bg-white/10 border-white/20 text-white placeholder:text-white/30 text-sm focus-visible:ring-white/40 focus-visible:border-white/50 rounded-none rounded-tr-lg rounded-bl-lg transition-all duration-300"
              />
            </div>
            
            <div className="space-y-1.5">
              <Label 
                htmlFor="password" 
                className="text-[10px] font-bold text-white/90 uppercase tracking-[0.1em] ml-0.5"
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
                className="h-10 bg-white/10 border-white/20 text-white placeholder:text-white/30 text-sm focus-visible:ring-white/40 focus-visible:border-white/50 rounded-none rounded-tr-lg rounded-bl-lg transition-all duration-300"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full bg-white hover:bg-white/90 text-[#4c1d95] h-10 rounded-none rounded-tr-lg rounded-bl-lg font-bold text-[11px] uppercase tracking-wider transition-all duration-300 mt-2 shadow-lg active:scale-[0.98]" 
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span>Signing In...</span>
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
