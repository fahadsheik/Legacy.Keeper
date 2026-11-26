"use client"

import type React from "react"
import { AdminTopBar } from "@/components/dashboard/admin-top-bar"
import { AdminSidebar } from "@/components/dashboard/admin-sidebar"

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="fixed top-0 left-0 right-0 z-40">
        <AdminTopBar />
      </div>
      <div className="flex flex-1 pt-16">
        <AdminSidebar />
        <main className="flex-1 ml-64 overflow-y-auto bg-gray-50 p-6 h-[calc(100vh-4rem)]">
          {children}
        </main>
      </div>
    </div>
  )
}
