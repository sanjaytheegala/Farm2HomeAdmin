
'use client';

import { useState, useEffect } from "react"
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from "@/firebase/index"
import { initiateEmailSignIn } from "@/firebase/non-blocking-login"
import { signOut } from "firebase/auth"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Loader2, AlertCircle, Eye, EyeOff } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { doc } from "firebase/firestore"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const auth = useAuth()
  const firestore = useFirestore()
  const { user, isUserLoading } = useUser()
  
  const adminDocRef = useMemoFirebase(() => 
    user ? doc(firestore, "roles_admin", user.uid) : null, 
    [firestore, user]
  )
  const { data: adminDoc, isLoading: isAdminLoading } = useDoc(adminDocRef)
  
  const router = useRouter()

  // Authorized if present in roles_admin, matching master email, or master UID
  const isActuallyAdmin = !!adminDoc || 
                          user?.email === 'eagletheegala@gmail.com' || 
                          user?.uid === '9D6tcHS3AYRyez91BjcQHu0Bw5h2';

  useEffect(() => {
    if (!isUserLoading && !isAdminLoading && user) {
      if (isActuallyAdmin) {
        router.push("/")
      } else {
        setError("Access Denied: Administrative authorization record not found.")
        signOut(auth)
      }
    }
  }, [user, isUserLoading, isAdminLoading, isActuallyAdmin, router, auth])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)
    
    initiateEmailSignIn(auth, email, password, (err) => {
      setIsSubmitting(false)
      setError("Authentication failed. Verify protocol credentials.")
    })
  }

  if (isUserLoading || isAdminLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-slate-50 dark:bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-background p-4">
      <div className="w-full max-w-[400px] space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-slate-800 dark:text-foreground">Admin Console</h1>
          <p className="text-slate-500 dark:text-muted-foreground text-sm font-medium">Authorized administrative workstation</p>
        </div>

        <Card className="border-none rounded-tr-[3rem] rounded-bl-[3rem] rounded-tl-none rounded-br-none overflow-hidden bg-gradient-to-br from-white to-red-600 dark:from-slate-900 dark:to-red-950 shadow-none">
          <CardContent className="p-8">
            {error && (
              <Alert variant="destructive" className="mb-6 rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none border-none bg-red-50 dark:bg-red-900/10 text-red-600 dark:text-red-400 shadow-none">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-xs font-semibold">{error}</AlertDescription>
              </Alert>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-[10px] font-bold uppercase tracking-widest text-slate-900 dark:text-slate-300 ml-1">Admin Email</Label>
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="admin@farm2home.com"
                  required 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 bg-white/50 dark:bg-muted/50 border-white/20 dark:border-border rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none focus:ring-primary/20 text-slate-900 dark:text-foreground shadow-none"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password" className="text-[10px] font-bold uppercase tracking-widest text-slate-900 dark:text-slate-300 ml-1">Security Key</Label>
                <div className="relative">
                  <Input 
                    id="password" 
                    type={showPassword ? "text" : "password"} 
                    placeholder="••••••••"
                    required 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-12 bg-white/50 dark:bg-muted/50 border-white/20 dark:border-border rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none focus:ring-primary/20 text-slate-900 dark:text-foreground pr-10 shadow-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full h-12 bg-slate-900 dark:bg-white dark:text-slate-900 hover:bg-slate-800 text-white rounded-tr-xl rounded-bl-xl rounded-tl-none rounded-br-none font-bold transition-all active:scale-[0.98] mt-4 border-none shadow-none" 
                disabled={isSubmitting}
              >
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Authenticate Access"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
