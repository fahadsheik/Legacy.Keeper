"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getPocketBase } from "@/lib/pocketbase/client";
import { signIn, signOut } from "@/lib/pocketbase/auth";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Mail, Lock, Shield } from "lucide-react";
import { toast } from "@/components/ui/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";
import Image from "next/image";
import login_ss from "../../../public/login-ss.png";

// Determine where to redirect based on role
function getRedirectPath(adminRole: string): string {
  const role = adminRole.trim().toLowerCase();
  if (role === "support agent") return "/support";
  if (role === "operations manager") return "/operations";
  // Super Admin, Affiliate Manager, Content Moderator, etc. → admin dashboard
  return "/admin/dashboard";
}

// Which set-session endpoint to call based on role
function getSessionEndpoint(adminRole: string): string {
  const role = adminRole.trim().toLowerCase();
  if (role === "support agent") return "/api/support/set-session";
  if (role === "operations manager") return "/api/operations/set-session";
  return "/api/admin/set-session";
}

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkUser = async () => {
      const pb = getPocketBase();
      if (!pb.authStore.isValid || !pb.authStore.model) return;
      try {
        const roles = await pb.collection("admin_user_roles").getList(1, 1, {
          filter: `user_id = "${pb.authStore.model.id}" && status = "active"`,
        });
        if (roles.items.length > 0) {
          router.push(getRedirectPath(roles.items[0].admin_role || ""));
        } else {
          router.push("/dashboard");
        }
      } catch {}
    };
    checkUser();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await signIn(email, password);
      if (!result.success || !result.user) {
        throw new Error(result.error || "Sign in failed");
      }

      const pb = getPocketBase();
      const roles = await pb.collection("admin_user_roles").getList(1, 5, {
        filter: `user_id = "${result.user.id}" && status = "active"`,
      });

      if (!roles.items.length) {
        await signOut();
        throw new Error("Access denied. No admin role assigned.");
      }

      // Use the first active role to determine destination
      const primaryRole = roles.items[0].admin_role || "";
      const sessionEndpoint = getSessionEndpoint(primaryRole);
      const redirectPath = getRedirectPath(primaryRole);

      const sessionRes = await fetch(sessionEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: pb.authStore.token,
          record: result.rawRecord ?? result.user,
        }),
      });

      if (!sessionRes.ok) {
        await signOut();
        throw new Error("Session error. Please try again.");
      }

      toast({
        title: "Login successful",
        description: `Redirecting to ${primaryRole} portal…`,
      });

      window.location.href = redirectPath;
    } catch (error: any) {
      setError(error.message || "An error occurred during login");
      toast({
        title: "Login failed",
        description: error.message || "An error occurred during login",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen flex-col md:flex-row">
      <div className="relative w-full md:w-1/2 h-64 md:h-auto min-h-screen">
        <Image src={login_ss} alt="Admin Login" fill className="object-cover w-full h-full" priority />
      </div>
      <div className="flex w-full md:w-1/2 items-center justify-center p-6 bg-white">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <div className="flex justify-center mb-4">
              <div className="p-3 bg-blue-100 rounded-full">
                <Shield className="h-8 w-8 text-blue-600" />
              </div>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">Staff Login</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Admin · Operations · Support — one login for all
            </p>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
            <div className="space-y-2">
              <Label htmlFor="admin-email">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input id="admin-email" type="email" placeholder="staff@legacykeeper.in"
                  className="pl-10" required value={email} onChange={e => setEmail(e.target.value)} />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="admin-password">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
                <Input id="admin-password" type="password" placeholder="••••••••"
                  className="pl-10" required value={password} onChange={e => setPassword(e.target.value)} />
              </div>
            </div>

            <Button type="submit" className="w-full bg-[#0a2642] hover:bg-[#0a2642]/90" disabled={loading}>
              {loading ? "Signing in…" : "Sign In"}
            </Button>

            <div className="text-center text-sm text-gray-500">
              Not a staff member?{" "}
              <a href="/" className="text-[#0a2642] font-medium hover:underline">User Login</a>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
