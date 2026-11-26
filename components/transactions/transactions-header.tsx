import type { User } from "@/lib/pocketbase/types"

interface TransactionsHeaderProps {
  userData: User | null
}

export function TransactionsHeader({ userData }: TransactionsHeaderProps) {
  return (
    <div className="flex flex-col space-y-2 page-header">
      <h1 className="text-2xl font-bold tracking-tight">Transactions</h1>
      <p className="text-muted-foreground">View transaction details here!</p>
    </div>
  )
}
