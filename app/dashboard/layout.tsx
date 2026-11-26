"use client";

import type React from "react";
import { Suspense, useEffect, useRef, useState } from "react";
import { TopBar } from "@/components/dashboard/top-bar";
import { Sidebar } from "@/components/dashboard/sidebar";
import { RoleProvider } from "@/components/dashboard/role-context";
import { Skeleton } from "@/components/ui/skeleton";
import { SuccessModalProvider } from "@/components/providers/success-modal-provider";
import { TrialGuard } from "@/components/dashboard/trial-guard";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useOrientationHandler } from "@/hooks/use-orientation-handler";
import { AccessibilityValidator } from "@/components/accessibility/accessibility-validator";

// Loading component for main content
function MainContentSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-10 w-32" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
      <Skeleton className="h-96 w-full" />
    </div>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialized = useRef(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Handle orientation changes with state preservation
  useOrientationHandler({
    preserveScrollPosition: true,
    preserveFormState: true,
    onOrientationChange: (orientation) => {
      // Close sidebar on orientation change to prevent layout issues
      if (sidebarOpen) {
        setSidebarOpen(false);
      }
    },
  });

  useEffect(() => {
    // Only run once per browser session using sessionStorage
    const hasRun = sessionStorage.getItem('profile_fix_run');
    if (hasRun || initialized.current) return;
    
    initialized.current = true;
    sessionStorage.setItem('profile_fix_run', 'true');

    // Run in background without blocking render
    fetch("/api/auth/fix-profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    }).catch(() => {});
  }, []);

  return (
    <RoleProvider>
      <SuccessModalProvider>
      <TrialGuard>
      <div className="flex min-h-screen flex-col">
        {/* Skip to main content link for keyboard navigation */}
        <a href="#main-content" className="skip-to-main">
          Skip to main content
        </a>

        {/* Accessibility validator (development only) */}
        <AccessibilityValidator />

        {/* Top Bar - Fixed on all screens */}
        <div className="fixed top-0 left-0 right-0 z-40 bg-white border-b">
          <TopBar onMobileMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        </div>

        <div className="flex flex-1 pt-16">
          {/* Sidebar - Hidden on mobile, overlay on tablet, fixed on desktop */}
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

          {/* Main Content - Responsive padding */}
          <main 
            id="main-content" 
            className="flex-1 md:ml-64 overflow-y-auto bg-gray-50 p-4 sm:p-6 h-[calc(100vh-4rem)]"
            tabIndex={-1}
          >
            <Suspense fallback={<MainContentSkeleton />}>
              {children}
            </Suspense>
          </main>
        </div>
      </div>
      </TrialGuard>
      </SuccessModalProvider>
    </RoleProvider>
  );
}
