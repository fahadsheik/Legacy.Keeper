import { HeroSection } from "@/components/landing/hero-section"
import { lazy, Suspense } from "react"
import { Skeleton } from "@/components/ui/skeleton"

// Lazy load below-the-fold sections for better initial page load performance
// Hero section is loaded immediately as it's above the fold
const Features = lazy(() => import("@/components/landing/features").then(mod => ({ default: mod.Features })))
const Pricing = lazy(() => import("@/components/landing/pricing").then(mod => ({ default: mod.Pricing })))
const FAQ = lazy(() => import("@/components/landing/faq").then(mod => ({ default: mod.FAQ })))

// Loading skeleton for landing page sections
function SectionLoadingSkeleton() {
  return (
    <div className="py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <Skeleton className="h-10 w-64 mx-auto mb-4" />
          <Skeleton className="h-6 w-96 mx-auto" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  return (
    <main className="min-h-screen">
      {/* Hero section loads immediately - above the fold */}
      <HeroSection />
      
      {/* Below-the-fold sections are lazy loaded */}
      <Suspense fallback={<SectionLoadingSkeleton />}>
        <Features />
      </Suspense>
      
      <Suspense fallback={<SectionLoadingSkeleton />}>
        <Pricing />
      </Suspense>
      
      <Suspense fallback={<SectionLoadingSkeleton />}>
        <FAQ />
      </Suspense>
    </main>
  )
}
