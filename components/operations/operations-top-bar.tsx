"use client";

import Link from "next/link";
import { Bell, Search, Briefcase, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { logoutOperations } from "@/app/actions/operations-auth";

export function OperationsTopBar() {
  return (
    <header className="h-14 bg-[#0a2642] text-white flex items-center justify-between px-6 border-b border-white/10">
      <div className="flex items-center gap-3">
        <Briefcase className="h-5 w-5 text-white/80" />
        <span className="font-bold text-lg tracking-tight">Operations Dashboard</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="relative hidden md:block">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-white/40" />
          <Input
            placeholder="Search..."
            className="pl-8 h-8 w-56 bg-white/10 border-white/20 text-white placeholder:text-white/40 text-sm focus-visible:ring-white/30"
          />
        </div>
        <Button variant="ghost" size="sm" className="text-white/70 hover:text-white hover:bg-white/10 relative">
          <Bell className="h-4 w-4" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-amber-400 rounded-full" />
        </Button>
        <form action={logoutOperations}>
          <Button
            type="submit"
            variant="ghost"
            size="sm"
            className="text-white/70 hover:text-white hover:bg-white/10 text-xs gap-1.5"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </Button>
        </form>
      </div>
    </header>
  );
}
