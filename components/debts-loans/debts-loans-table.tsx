"use client"

import { useState, useCallback, useMemo } from "react"
import { Button } from "@/components/ui/button"
import { Trash2, Lock } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import { DetailsDebtLoanModal } from "./details-debt-loan-modal"
import { EditDebtLoanModal } from "./edit-debt-loan-modal"
import { DeleteDebtLoanModal } from "./delete-debt-loan-modal"
import { DebtsLoansFilter } from "./debts-loans-filter"
import { useRole } from "@/components/dashboard/role-context"
import { ResponsiveTable, ColumnDef } from "@/components/ui/responsive-table"
import type { DebtLoan } from "@/lib/pocketbase/types"

interface DebtsLoansTableProps {
  data: DebtLoan[]
  type: "given" | "received"
}

export function DebtsLoansTable({ data, type }: DebtsLoansTableProps) {
  const { currentRole } = useRole();
  const [filteredData, setFilteredData] = useState<DebtLoan[]>(data)
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedDebtLoan, setSelectedDebtLoan] = useState<DebtLoan | null>(null)
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

  const itemsPerPage = 10
  const totalPages = Math.ceil(filteredData.length / itemsPerPage)

  const handleFilter = useCallback((filtered: DebtLoan[]) => {
    setFilteredData(filtered)
    setCurrentPage(1)
  }, [])

  const paginatedData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    return filteredData.slice(startIndex, startIndex + itemsPerPage)
  }, [filteredData, currentPage, itemsPerPage])

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleViewDetails = (debtLoan: DebtLoan) => {
    setSelectedDebtLoan(debtLoan)
    setIsDetailsModalOpen(true)
  }

  const handleEdit = (debtLoan: DebtLoan) => {
    setSelectedDebtLoan(debtLoan)
    setIsEditModalOpen(true)
  }

  const handleDelete = (debtLoan: DebtLoan) => {
    setSelectedDebtLoan(debtLoan)
    setIsDeleteModalOpen(true)
  }

  // Define columns for ResponsiveTable
  const columns: ColumnDef<DebtLoan>[] = [
    {
      id: "person",
      header: "Person",
      essential: true,
      cell: (item) => item.person,
    },
    {
      id: "amount",
      header: "Amount",
      essential: true,
      cell: (item) => `₹${Number(item.amount).toLocaleString("en-IN")}`,
    },
    {
      id: "start_date",
      header: "Start Date",
      cell: (item) => format(new Date(item.start_date), "MMM d, yyyy"),
    },
    {
      id: "status",
      header: "Status",
      essential: true,
      cell: (item) => (
        <Badge
          variant="outline"
          className={`${
            item.status === "Active"
              ? "border-green-500 bg-green-50 text-green-700"
              : item.status === "Completed"
                ? "border-blue-500 bg-blue-50 text-blue-700"
                : "border-red-500 bg-red-50 text-red-700"
          }`}
        >
          {item.status}
        </Badge>
      ),
    },
    {
      id: "approval",
      header: "Approval",
      cell: (item) => (
        <div className="flex items-center gap-1.5">
          <Badge
            variant="outline"
            className={`${
              item.approval_status === "approved"
                ? "border-green-500 bg-green-50 text-green-700"
                : item.approval_status === "rejected"
                  ? "border-red-500 bg-red-50 text-red-700"
                  : "border-yellow-500 bg-yellow-50 text-yellow-700"
            }`}
          >
            {item.approval_status ?? "pending"}
          </Badge>
          {item.is_locked && (
            <Lock className="h-3.5 w-3.5 text-gray-500" aria-label="Locked" />
          )}
        </div>
      ),
    },
    {
      id: "payment_mode",
      header: "Payment Mode",
      cell: (item) => item.payment_mode || "N/A",
    },
    {
      id: "actions",
      header: "Actions",
      essential: true,
      className: "text-right",
      cell: (item) => (
        <div className="flex items-center justify-end gap-2">
          {item.is_locked ? (
            <>
              <Button
                variant="outline"
                size="sm"
                className="h-11 min-h-[44px] text-xs font-medium"
                onClick={() => handleViewDetails(item)}
              >
                Update
              </Button>
              {currentRole?.name !== "nominee" && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11 min-h-[44px] min-w-[44px] text-red-600 hover:text-red-700"
                  onClick={() => handleDelete(item)}
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Delete</span>
                </Button>
              )}
            </>
          ) : (
            <>
              <Button
                variant="ghost"
                size="icon"
                className="h-11 w-11 min-h-[44px] min-w-[44px]"
                onClick={() => handleViewDetails(item)}
              >
                <span className="sr-only">View Details</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
              </Button>
              {currentRole?.name !== "nominee" && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-11 w-11 min-h-[44px] min-w-[44px]"
                    onClick={() => handleEdit(item)}
                  >
                    <span className="sr-only">Edit</span>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-11 w-11 min-h-[44px] min-w-[44px] text-red-600 hover:text-red-700"
                    onClick={() => handleDelete(item)}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span className="sr-only">Delete</span>
                  </Button>
                </>
              )}
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <DebtsLoansFilter originalData={data} onFilter={handleFilter} />
      
      <ResponsiveTable
        data={paginatedData}
        columns={columns}
        keyExtractor={(item) => item.id}
        enableExpand={true}
      />

      {totalPages > 1 && (
        <div className="flex flex-wrap justify-center gap-1">
          <Button
            variant="outline"
            size="sm"
            className="min-h-[44px]"
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <Button
              key={page}
              variant={currentPage === page ? "default" : "outline"}
              size="sm"
              className="min-h-[44px] min-w-[44px]"
              onClick={() => handlePageChange(page)}
            >
              {page}
            </Button>
          ))}
          <Button
            variant="outline"
            size="sm"
            className="min-h-[44px]"
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      )}

      {selectedDebtLoan && (
        <>
          <DetailsDebtLoanModal
            isOpen={isDetailsModalOpen}
            onClose={() => setIsDetailsModalOpen(false)}
            debtLoan={selectedDebtLoan}
          />
          <EditDebtLoanModal
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            debtLoan={selectedDebtLoan}
            onSuccess={() => window.location.reload()}
          />
          <DeleteDebtLoanModal
            isOpen={isDeleteModalOpen}
            onClose={() => setIsDeleteModalOpen(false)}
            debtLoan={selectedDebtLoan}
          />
        </>
      )}
    </div>
  )
}
