"use client"

export const dynamic = 'force-dynamic';

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { getPocketBase } from "@/lib/pocketbase/client";
import { signIn as pbSignIn } from "@/lib/pocketbase/auth";
import { toast } from '@/components/ui/use-toast'
import { loginUser } from '@/app/actions/auth-actions'

export default function TestAuthPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Login form state
  const [loginData, setLoginData] = useState({
    email: 'test@legacykeeper.com',
    password: 'TestUser123!'
  })

  // Register form state
  const [registerData, setRegisterData] = useState({
    name: 'Tutorial Test User',
    email: 'test@legacykeeper.com',
    password: 'TestUser123!',
    phone: '1234567890',
    dob: '1990-01-01',
    gender: 'male'
  })

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const result = await loginUser(loginData.email, loginData.password)
      
      if (result.success === false) {
        setError(result.error)
        toast({
          title: "Login failed",
          description: result.error,
          variant: "destructive",
        })
      } else {
        // Success - the server action will handle the redirect
        toast({
          title: "Login successful! 🎉",
          description: "Welcome to Legacy Keeper",
        })
      }
    } catch (error: any) {
      setError(error.message)
      toast({
        title: "Login failed",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      // Use the test registration endpoint
      const response = await fetch('/api/auth/test-register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registerData),
      })

      const regResult = await response.json()

      if (!response.ok) {
        throw new Error(regResult.error || 'Registration failed')
      }

      toast({
        title: "Registration successful! 🎉",
        description: "Account created successfully. You can now login.",
      })

      // Auto-login after successful registration
      const signInResult = await pbSignIn(registerData.email, registerData.password)
      if (!signInResult.success) {
        throw new Error(signInResult.error || "Sign in failed")
      }

      router.push('/dashboard')
    } catch (error: any) {
      setError(error.message)
      toast({
        title: "Registration failed",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleQuickLogin = async (userType: 'test' | 'demo' | 'admin') => {
    const credentials = {
      test: { email: 'test@legacykeeper.com', password: 'TestUser123!' },
      demo: { email: 'demo@legacykeeper.com', password: 'DemoUser123!' },
      admin: { email: 'admin@legacykeeper.com', password: 'AdminUser123!' }
    }

    setLoginData(credentials[userType])
    
    // Auto-submit login
    setLoading(true)
    setError(null)

    try {
      const result = await loginUser(credentials[userType].email, credentials[userType].password)
      
      if (result.success === false) {
        setError(result.error)
        toast({
          title: "Quick login failed",
          description: result.error,
          variant: "destructive",
        })
      } else {
        // Success - the server action will handle the redirect
        toast({
          title: "Quick login successful! 🎉",
          description: `Logged in as ${userType} user`,
        })
      }
    } catch (error: any) {
      setError(error.message)
      toast({
        title: "Quick login failed",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Tutorial System Test</h1>
          <p className="text-gray-600 mt-2">Test authentication for tutorial system</p>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Quick Login Buttons */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Quick Login (Test Users)</CardTitle>
            <CardDescription>Pre-configured test accounts for immediate testing</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button 
              onClick={() => handleQuickLogin('test')} 
              disabled={loading}
              className="w-full"
              variant="outline"
            >
              Login as Test User
            </Button>
            <Button 
              onClick={() => handleQuickLogin('demo')} 
              disabled={loading}
              className="w-full"
              variant="outline"
            >
              Login as Demo User
            </Button>
            <Button 
              onClick={() => handleQuickLogin('admin')} 
              disabled={loading}
              className="w-full"
              variant="outline"
            >
              Login as Admin User
            </Button>
          </CardContent>
        </Card>

        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="register">Register</TabsTrigger>
          </TabsList>

          <TabsContent value="login">
            <Card>
              <CardHeader>
                <CardTitle>Login</CardTitle>
                <CardDescription>Sign in to your account</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input
                      id="login-email"
                      type="email"
                      value={loginData.email}
                      onChange={(e) => setLoginData(prev => ({ ...prev, email: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <Input
                      id="login-password"
                      type="password"
                      value={loginData.password}
                      onChange={(e) => setLoginData(prev => ({ ...prev, password: e.target.value }))}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? 'Logging in...' : 'Login'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="register">
            <Card>
              <CardHeader>
                <CardTitle>Register</CardTitle>
                <CardDescription>Create a new account</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="register-name">Name</Label>
                    <Input
                      id="register-name"
                      value={registerData.name}
                      onChange={(e) => setRegisterData(prev => ({ ...prev, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-email">Email</Label>
                    <Input
                      id="register-email"
                      type="email"
                      value={registerData.email}
                      onChange={(e) => setRegisterData(prev => ({ ...prev, email: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-password">Password</Label>
                    <Input
                      id="register-password"
                      type="password"
                      value={registerData.password}
                      onChange={(e) => setRegisterData(prev => ({ ...prev, password: e.target.value }))}
                      required
                      minLength={6}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="register-phone">Phone</Label>
                    <Input
                      id="register-phone"
                      value={registerData.phone}
                      onChange={(e) => setRegisterData(prev => ({ ...prev, phone: e.target.value }))}
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loading}>
                    {loading ? 'Registering...' : 'Register'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="text-center text-sm text-gray-600">
          <p>After successful login, you'll be redirected to the dashboard</p>
          <p className="mt-1">Look for the tutorial button (help icon) in the top navigation!</p>
        </div>
      </div>
    </div>
  )
}