import { Users, UserCheck, UserCog } from "lucide-react"
import Link from "next/link"
import { ResponsiveGrid } from "@/components/layout/responsive-grid"

interface SummaryCardsProps {
  summaryData: {
    requests: number
    trustees: number
    nominees: number
  }
}

export function SummaryCards({ summaryData }: SummaryCardsProps) {
  const cards = [
    {
      title: "Requests",
      count: summaryData.requests.toString().padStart(2, "0"),
      icon: Users,
      color: "bg-blue-50",
      iconColor: "text-blue-500",
      href: "/dashboard/requests",
    },
    {
      title: "Trustees",
      count: summaryData.trustees.toString().padStart(2, "0"),
      icon: UserCheck,
      color: "bg-green-50",
      iconColor: "text-green-500",
      href: "/dashboard/trustees",
    },
    {
      title: "Nominees",
      count: summaryData.nominees.toString().padStart(2, "0"),
      icon: UserCog,
      color: "bg-indigo-50",
      iconColor: "text-indigo-500",
      href: "/dashboard/nominees",
    },
  ]

  return (
    <ResponsiveGrid 
      cols={{ mobile: 1, tablet: 2, desktop: 3 }} 
      gap="md" 
      className="stats-overview"
    >
      {cards.map((card, i) => (
        <div key={i} className="rounded-lg border bg-white p-4 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-700">{card.title}</p>
              <div className="text-2xl sm:text-3xl font-bold" role="heading" aria-level="2">{card.count}</div>
            </div>
            <div className={`rounded-full p-3 ${card.color}`}>
              <card.icon className={`h-5 w-5 sm:h-6 sm:w-6 ${card.iconColor}`} />
            </div>
          </div>
          <Link
            href={card.href}
            className="mt-4 inline-flex items-center text-sm font-medium text-blue-600 hover:underline min-h-[44px]"
          >
            View Details
            <svg
              className="ml-1 h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>
      ))}
    </ResponsiveGrid>
  )
}
