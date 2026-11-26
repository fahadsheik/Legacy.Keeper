"use client"

import type React from "react"

import { useState } from "react"
import type { DepositInvestment } from "@/lib/pocketbase/types"
import { Button } from "@/components/ui/button"
import { Pencil, Trash2, Eye } from "lucide-react"
import { AddDepositInvestmentModal } from "./add-deposit-investment-modal"
import { EditDepositInvestmentModal } from "./edit-deposit-investment-modal"
import { DepositInvestmentDetailsModal } from "./deposit-investment-details-modal"
import { Pagination } from "@/components/ui/pagination"
import { useRole } from "@/components/dashboard/role-context"
import { useSuccessModal } from "@/components/providers/success-modal-provider"
import { deleteDepositInvestment } from "@/app/actions/deposits-investments"
import { useToast } from "@/components/ui/use-toast"
import { ResponsiveTable, ColumnDef } from "@/components/ui/responsive-table"

interface DepositsInvestmentsTableProps {
  depositsInvestments: DepositInvestment[]
  loading: boolean
  onRefresh: () => Promise<void>
}

export function DepositsInvestmentsTable({ depositsInvestments, loading, onRefresh }: DepositsInvestmentsTableProps) {
  const { currentRole } = useRole();
  const { showDeleteConfirm, showSuccess } = useSuccessModal()
  const { toast } = useToast()
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(5)
  const [selectedItem, setSelectedItem] = useState<DepositInvestment | null>(null)
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false)

  const handleDeleteClick = (item: DepositInvestment) => {
    showDeleteConfirm(`Are you sure you want to Delete "${item.name}"?`, async () => {
      try {
        const result = await deleteDepositInvestment(item.id)
        if (result.success) {
          showSuccess("Investment Deleted Successfully")
          await onRefresh()
        } else {
          toast({ title: "Error", description: result.error || "Failed to delete.", variant: "destructive" })
        }
      } catch {
        toast({ title: "Error", description: "An unexpected error occurred.", variant: "destructive" })
      }
    })
  }

  // Calculate pagination
  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentItems = depositsInvestments.slice(indexOfFirstItem, indexOfLastItem)
  const totalPages = Math.ceil(depositsInvestments.length / itemsPerPage)

  const handlePageChange = (page: number) => {
    setCurrentPage(page)
  }

  const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setItemsPerPage(Number(e.target.value))
    setCurrentPage(1)
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
  }

  const getInvestmentTypeLabel = (type: string) => {
    switch (type) {
      case "Bank":
        return "FD"
      case "Gold":
      case "Silver":
        return type
      case "Shares":
      case "Bond":
        return type
      case "Property":
        return "Property"
      case "DigitalAsset":
        return "Digital Asset"
      case "Other":
        return "Other"
      default:
        return type
    }
  }

  // Define columns for ResponsiveTable
  const columns: ColumnDef<DepositInvestment>[] = [
    {
      id: "date",
      header: "Date",
      essential: true,
      cell: (item) => formatDate(item.date),
    },
    {
      id: "name",
      header: "Investment Name",
      essential: true,
      cell: (item) => <span className="font-medium">{item.name}</span>,
    },
    {
      id: "description",
      header: "Investment Description",
      cell: (item) => item.description || "-",
    },
    {
      id: "investment_type",
      header: "Investment Type",
      cell: (item) => getInvestmentTypeLabel(item.investment_type),
    },
    {
      id: "amount",
      header: "Amount",
      essential: true,
      cell: (item) => `₹${item.amount.toLocaleString()}`,
    },
    {
      id: "actions",
      header: "Action",
      essential: true,
      className: "text-center",
      cell: (item) => (
        <div className="flex justify-center space-x-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-11 w-11 min-h-[44px] min-w-[44px]"
            onClick={() => {
              setSelectedItem(item)
              setIsDetailsModalOpen(true)
            }}
          >
            <Eye className="h-4 w-4" />
            <span className="sr-only">View</span>
          </Button>
          {currentRole?.name !== "nominee" && (
            <Button
              variant="ghost"
              size="icon"
              className="h-11 w-11 min-h-[44px] min-w-[44px]"
              onClick={() => {
                setSelectedItem(item)
                setIsEditModalOpen(true)
              }}
            >
              <Pencil className="h-4 w-4" />
              <span className="sr-only">Edit</span>
            </Button>
          )}
          {currentRole?.name !== "nominee" && (
            <Button
              variant="ghost"
              size="icon"
              className="h-11 w-11 min-h-[44px] min-w-[44px]"
              onClick={() => handleDeleteClick(item)}
            >
              <Trash2 className="h-4 w-4" />
              <span className="sr-only">Delete</span>
            </Button>
          )}
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="rounded-md border p-8 text-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <ResponsiveTable
        data={currentItems}
        columns={columns}
        keyExtractor={(item) => item.id}
        enableExpand={true}
      />

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:space-x-2">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium">{indexOfFirstItem + 1}</span> to{" "}
            <span className="font-medium">{Math.min(indexOfLastItem, depositsInvestments.length)}</span> of{" "}
            <span className="font-medium">{depositsInvestments.length}</span> entries
          </p>
          <div className="flex items-center space-x-2">
            <p className="text-sm text-muted-foreground">Items per page</p>
            <select
              className="h-11 min-h-[44px] w-16 rounded-md border border-input bg-background px-2 text-xs"
              value={itemsPerPage}
              onChange={handleItemsPerPageChange}
            >
              <option value={5}>05</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      </div>

      {/* Modals */}
      <AddDepositInvestmentModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={onRefresh}
      />

      {selectedItem && (
        <>
          <EditDepositInvestmentModal
            isOpen={isEditModalOpen}
            onClose={() => setIsEditModalOpen(false)}
            onSuccess={onRefresh}
            depositInvestment={selectedItem}
          />

          <DepositInvestmentDetailsModal
            isOpen={isDetailsModalOpen}
            onClose={() => setIsDetailsModalOpen(false)}
            depositInvestment={selectedItem}
          />
        </>
      )}
    </div>
  )
}
