"use client";

import type React from "react";
import { OperationsSidebar } from "@/components/operations/operations-sidebar";
import { OperationsTopBar } from "@/components/operations/operations-top-bar";

export function OperationsShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="fixed top-0 left-0 right-0 z-40">
        <OperationsTopBar />
      </div>
      <div className="flex flex-1 pt-14">
        <OperationsSidebar />
        <main className="flex-1 ml-64 overflow-y-auto bg-gray-50 p-6 min-h-[calc(100vh-3.5rem)]">
          {children}
        </main>
      </div>
    </div>
  );
}
