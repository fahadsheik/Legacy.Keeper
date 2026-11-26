"use client";

import type React from "react";
import { SupportSidebar } from "./support-sidebar";
import { SupportTopBar } from "./support-top-bar";

export function SupportShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="fixed top-0 left-0 right-0 z-40">
        <SupportTopBar />
      </div>
      <div className="flex flex-1 pt-14">
        <SupportSidebar />
        <main className="flex-1 ml-64 overflow-y-auto bg-gray-50 p-6 min-h-[calc(100vh-3.5rem)]">
          {children}
        </main>
      </div>
    </div>
  );
}
