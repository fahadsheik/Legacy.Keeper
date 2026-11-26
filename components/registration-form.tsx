"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Upload, User, Mail, Phone, Calendar, Lock } from "lucide-react"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { toast } from "@/components/ui/use-toast"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { getMaxDobFor18, isAtLeast18, today } from "@/lib/utils/age-validation"

export function RegistrationForm({ onSwitchToLogin }: { onSwitchToLogin?: () => void }) {
  const router = useRouter()
  const [isUploading, setIsUploading] = useState(false)
  const [fileName, setFileName] = useState("")
  const [gender, setGender] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Form data state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    dob: "",
    governmentIdUrl: null as File | null,
    countryCode: "91",
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [id.replace("registration-", "")]: value,
    }))
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0]
      setFileName(file.name)
      setFormData((prev) => ({
        ...prev,
        governmentIdUrl: file,
      }))
    }
  }

  const handleCountryCodeChange = (value: string) => {
    setFormData((prev) => ({ ...prev, countryCode: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    if (!isAtLeast18(formData.dob)) {
      setError("You must be at least 18 years old to register.")
      setLoading(false)
      return
    }

    try {
      // Call the server action which handles sign-up AND sets the pb_auth cookie
      const response = await fetch("/api/auth/register-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: formData.email,
          password: formData.password,
          name: formData.name,
          phone: `+${formData.countryCode}${formData.phone}`,
          dob: formData.dob,
          gender,
        }),
      })

      const result = await response.json()

      if (!response.ok || result.error) {
        throw new Error(result.error || "Registration failed")
      }

      toast({
        title: "Registration successful",
        description: "Your account has been created successfully.",
      })

      // Hard redirect so the browser sends the fresh pb_auth cookie on the next request
      window.location.href = '/dashboard'
    } catch (error: any) {
      setError(error.message || "An error occurred during registration")
      toast({
        title: "Registration failed",
        description: error.message || "An error occurred during registration",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleLoginClick = () => {
    if (onSwitchToLogin) {
      onSwitchToLogin();
    }
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      <div className="text-center">
        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">Welcome to Legacy keeper</h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Your All-in-One Solution for Secure Financial Management, Investments, and Loan Tracking
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="registration-name">Name</Label>
          <div className="relative">
            <User className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
            <Input
              id="registration-name"
              placeholder="Username"
              className="pl-10 h-11 w-full"
              required
              value={formData.name}
              onChange={handleInputChange}
              suppressHydrationWarning
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="registration-email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
            <Input
              id="registration-email"
              type="email"
              placeholder="Username123@gmail.com"
              className="pl-10 h-11 w-full"
              required
              value={formData.email}
              onChange={handleInputChange}
              suppressHydrationWarning
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="registration-password">Password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
            <Input
              id="registration-password"
              type="password"
              placeholder="••••••••"
              className="pl-10 h-11 w-full"
              required
              value={formData.password}
              onChange={handleInputChange}
              minLength={6}
              suppressHydrationWarning
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="registration-phone">Phone number</Label>
          <div className="flex gap-2">
            <Select value={formData.countryCode} onValueChange={handleCountryCodeChange}>
              <SelectTrigger className="w-[80px] h-11">
                <SelectValue placeholder="+91" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">+1</SelectItem>
                <SelectItem value="44">+44</SelectItem>
                <SelectItem value="91">+91</SelectItem>
                <SelectItem value="61">+61</SelectItem>
                <SelectItem value="86">+86</SelectItem>
              </SelectContent>
            </Select>
            <div className="relative flex-1">
              <Phone className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
              <Input
                id="registration-phone"
                type="tel"
                placeholder="12345 67890"
                className="pl-10 h-11 w-full"
                required
                value={formData.phone}
                onChange={handleInputChange}
                suppressHydrationWarning
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="registration-dob">Date of Birth</Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
            <Input
              id="registration-dob"
              type="date"
              className="pl-10 h-11 w-full"
              required
              max={getMaxDobFor18()}
              min="1900-01-01"
              value={formData.dob}
              onChange={handleInputChange}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="gender">Gender</Label>
          <RadioGroup value={gender} onValueChange={setGender} className="flex flex-col sm:flex-row sm:space-x-4 space-y-2 sm:space-y-0">
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="male" id="male" className="h-5 w-5" />
              <Label htmlFor="male" className="cursor-pointer">Male</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="female" id="female" className="h-5 w-5" />
              <Label htmlFor="female" className="cursor-pointer">Female</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="other" id="other" className="h-5 w-5" />
              <Label htmlFor="other" className="cursor-pointer">Other</Label>
            </div>
          </RadioGroup>
        </div>

        <div className="space-y-2">
          <Label htmlFor="government-id">Government ID</Label>
          <div className="border-2 border-dashed border-blue-300 rounded-md p-6 text-center">
            <div className="flex flex-col items-center justify-center">
              <Upload className="h-10 w-10 text-muted-foreground mb-2" />
              <p className="text-sm font-medium">Drag & Drop files here</p>
              <p className="text-xs text-muted-foreground mt-1">Supported format : pdf, jpg, jpeg.</p>
              <p className="text-xs text-muted-foreground mt-1">Or</p>
              <Button
                type="button"
                variant="secondary"
                className="mt-2 bg-[#0a2642] text-white hover:bg-[#0a2642]/90"
                onClick={() => document.getElementById("file-upload")?.click()}
                suppressHydrationWarning
              >
                Browse Files
              </Button>
              <input
                id="file-upload"
                type="file"
                className="hidden"
                accept=".pdf,.jpg,.jpeg"
                onChange={handleFileChange}
              />
              {fileName && <p className="text-xs mt-2 text-green-600">File selected: {fileName}</p>}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Checkbox id="terms" required suppressHydrationWarning />
          <Label htmlFor="terms" className="text-sm leading-none">
            By signing in or registering your account, you agree with our{" "}
            <Link href="#" className="text-[#0a2642] font-medium hover:underline">
              Terms & Conditions
            </Link>{" "}
            and{" "}
            <Link href="#" className="text-[#0a2642] font-medium hover:underline">
              Privacy Statement
            </Link>
          </Label>
        </div>

        <Button type="submit" className="w-full h-11 bg-[#0a2642] hover:bg-[#0a2642]/90" disabled={loading} suppressHydrationWarning>
          {loading ? "Registering..." : "Register"}
        </Button>

        <div className="text-center text-sm">
          Already a user?{" "}
          <button type="button" onClick={handleLoginClick} className="text-[#0a2642] font-medium hover:underline" suppressHydrationWarning>
            Login
          </button>
        </div>
      </form>
    </div>
  )
}
