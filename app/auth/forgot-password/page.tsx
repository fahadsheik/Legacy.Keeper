"use client";

import { useState } from "react";
import { getPocketBase } from "@/lib/pocketbase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ArrowLeft, Mail, CheckCircle } from "lucide-react";
import { ResponsiveContainer } from "@/components/layout/responsive-container";
import Link from "next/link";
import Image from "next/image";
import login_ss from "../../../public/login-ss.png";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const pb = getPocketBase();
      await pb.collection("users").requestPasswordReset(email);
      setIsSuccess(true);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An unexpected error occurred. Please try again.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col md:flex-row">
      <div className="relative w-full md:w-1/2 h-64 md:h-auto min-h-screen">
        <Image
          src={login_ss}
          alt="Forgot Password Illustration"
          fill
          className="object-cover w-full h-full"
          priority
        />
      </div>

      <div className="flex w-full md:w-1/2 items-center justify-center p-4 sm:p-6 bg-white">
        <ResponsiveContainer maxWidth="md" padding="none" className="w-full">
          <div className="text-center mb-6">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Forgot Password</h1>
            <p className="mt-2 text-xs sm:text-sm text-gray-600">
              Enter your email address and we&apos;ll send you a link to reset your password.
            </p>
          </div>

          {!isSuccess ? (
            <Card className="p-4 sm:p-6">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                  <Mail className="h-5 w-5" />
                  Reset Password
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm">
                  We&apos;ll send you a secure link to reset your password
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Enter your email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      disabled={isLoading}
                      className="h-11 w-full"
                    />
                  </div>

                  {error && (
                    <Alert variant="destructive">
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}

                  <Button type="submit" className="w-full h-11" disabled={isLoading || !email}>
                    {isLoading ? "Sending..." : "Send Reset Link"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          ) : (
            <Card className="p-4 sm:p-6">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="flex items-center gap-2 text-green-600 text-lg sm:text-xl">
                  <CheckCircle className="h-5 w-5" />
                  Email Sent
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="text-center space-y-4">
                  <p className="text-sm sm:text-base text-gray-600">
                    We&apos;ve sent a password reset link to <strong>{email}</strong>
                  </p>
                  <p className="text-xs sm:text-sm text-gray-500">
                    Check your email and click the link to reset your password.
                    The link will expire in 1 hour.
                  </p>
                  <Button
                    variant="outline"
                    className="h-11"
                    onClick={() => { setIsSuccess(false); setEmail(""); }}
                  >
                    Send Another Email
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="text-center mt-6">
            <Link href="/" className="inline-flex items-center gap-2 text-xs sm:text-sm text-blue-600 hover:text-blue-500">
              <ArrowLeft className="h-4 w-4" />
              Back to Login
            </Link>
          </div>
        </ResponsiveContainer>
      </div>
    </main>
  );
}
