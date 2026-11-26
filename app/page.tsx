"use client";

import { useRouter } from "next/navigation";
import { getPocketBase } from "@/lib/pocketbase/client";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RegistrationForm } from "@/components/registration-form";
import { LoginForm } from "@/components/login-form";
import { ResponsiveContainer } from "@/components/layout/responsive-container";
import Image from "next/image";
import login_ss from "../public/login-ss.png";

export const dynamic = "force-dynamic";

export default function Home() {
  const router = useRouter();
  const [tab, setTab] = useState("register");

  // Check if user is already logged in on client side (redirect handled by middleware/layout)
  // Removed useEffect - authentication check should be in middleware or server component

  return (
    <main className="flex min-h-screen flex-col md:flex-row">
      {/* Left side with PNG image */}
      <div className="relative w-full md:w-1/2 h-64 md:h-auto min-h-screen">
        <Image
          src={login_ss}
          alt="Login Illustration"
          fill
          className="object-cover w-full h-full"
          priority
        />
      </div>
      {/* Right side with forms */}
      <div className="flex w-full md:w-1/2 items-center justify-center p-4 sm:p-6 bg-white">
        <ResponsiveContainer maxWidth="md" padding="none" className="w-full">
          <Tabs value={tab} onValueChange={setTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6 h-11">
              <TabsTrigger value="register" className="h-full">Register</TabsTrigger>
              <TabsTrigger value="login" className="h-full">Login</TabsTrigger>
            </TabsList>
            <TabsContent value="register">
              <RegistrationForm onSwitchToLogin={() => setTab("login")} />
            </TabsContent>
            <TabsContent value="login">
              <LoginForm />
            </TabsContent>
          </Tabs>
        </ResponsiveContainer>
      </div>
    </main>
  );
}
