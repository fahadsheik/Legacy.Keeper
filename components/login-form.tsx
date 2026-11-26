"use client"

import type React from "react"

import { useRouter } from "next/navigation"
import { useState } from "react"
import Link from "next/link"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Mail, Lock } from "lucide-react"
import { toast } from "@/components/ui/use-toast"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { loginUser } from "@/app/actions/auth-actions"

export function LoginForm() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // Check if this is a staff email - redirect to admin login
    const staffEmails = ['ops@legacykeeper.com', 'support@legacykeeper.com', 'admin@legacykeeper.com'];
    if (staffEmails.includes(email.toLowerCase().trim())) {
      toast({
        title: "Redirecting to staff login",
        description: "Please use the staff login page for your account.",
      });
      router.push('/admin/login');
      return;
    }

    try {
      const result = await loginUser(email, password)
      
      if (result.success === false) {
        setError(result.error)
        toast({
          title: "Login failed",
          description: result.error,
          variant: "destructive",
        })
      } else {
        // Hard redirect so the browser sends the fresh pb_auth cookie on the next request
        window.location.href = '/dashboard'
      }
    } catch (error: any) {
      // Check if it's a redirect error (Next.js throws this)
      if (error.message?.includes('NEXT_REDIRECT')) {
        // This is expected, the redirect is happening
        return
      }
      
      setError(error.message || "An error occurred during login")
      toast({
        title: "Login failed",
        description: error.message || "An error occurred during login",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleRegisterClick = () => {
    const registerTab = document.querySelector('[value="register"]') as HTMLButtonElement
    if (registerTab) registerTab.click()
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="text-center">
        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">Login</h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">Please enter your credentials to login</p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="login-email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
            <Input
              id="login-email"
              type="email"
              placeholder="Username123@gmail.com"
              className="pl-10 h-11 w-full"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="login-password">Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
            <Input
              id="login-password"
              type="password"
              placeholder="••••••••"
              className="pl-10 h-11 w-full"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
          <div className="flex items-center space-x-2">
            <Checkbox id="remember" className="h-5 w-5" />
            <Label htmlFor="remember" className="text-sm leading-none cursor-pointer">
              Keep me signed in
            </Label>
          </div>
          <button type="button" className="text-sm text-[#0a2642] hover:underline text-left sm:text-right">
            <Link href="/auth/forgot-password">Forgot password?</Link>
          </button>
        </div>

        <Button type="submit" className="w-full h-11 bg-[#0a2642] hover:bg-[#0a2642]/90" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </Button>

        <div className="text-center text-sm">
          Don&apos;t have an account?{" "}
          <button type="button" onClick={handleRegisterClick} className="text-[#0a2642] font-medium hover:underline">
            Register
          </button>
        </div>

        <div className="text-center text-sm text-gray-500 pt-4 border-t">
          Admin user?{" "}
          <a href="/admin/login" className="text-[#0a2642] font-medium hover:underline">
            Admin Login
          </a>
        </div>
      </form>
    </div>
  )
}
