"use client"

import { getInsuranceList } from "@/app/actions/insurance"
import { Pagination } from "@/components/ui/pagination"
import { InsuranceFilter } from "./insurance-filter"
import { formatCurrency } from "@/lib/utils"
import { DeleteInsuranceModal } from "./delete-insurance-modal"
import { EditInsuranceModal } from "./edit-insurance-modal"
import { InsuranceDetailsModal } from "./insurance-details-modal"
import { DownloadIcon, Eye, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { exportToCSV } from "@/utils/csv-export"
import { useEffect, useState } from "react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ResponsiveTable, ColumnDef } from "@/components/ui/responsive-table"

export function InsuranceTable({
  currentPage = 1,
  insuranceType = "All",
  searchQuery = "",
  userId,
}: {
  currentPage?: number
  insuranceType?: string
  searchQuery?: string
  userId?: string
}) {
  const [itemsPerPage, setItemsPerPage] = useState("5")
  const [insurances, setInsurances] = useState<any[]>([])
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [selectedInsurance, setSelectedInsurance] = useState<any | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)

  useEffect(() => {
    setLoading(true)
    getInsuranceList(currentPage, Number(itemsPerPage), insuranceType, searchQuery, userId).then(({ data, count }) => {
      setInsurances(data)
      setCount(count)
      setLoading(false)
    })
  }, [currentPage, itemsPerPage, insuranceType, searchQuery, userId])

  const totalPages = Math.ceil(count / Number(itemsPerPage))
  const startIndex = (currentPage - 1) * Number(itemsPerPage)
  const endIndex = Math.min(startIndex + Number(itemsPerPage), count)

  const handleExportCSV = async () => {
    const { data } = await getInsuranceList(1, 1000, insuranceType, searchQuery, userId)
    const csvData = data.map((item: any) => ({
      Date: new Date(item.date).toLocaleDateString(),
      Name: item.name,
      Type: item.insurance_type,
      Amount: formatCurrency(item.amount),
      Description: item.description || "",
    }))
    exportToCSV(csvData, "insurance_data")
  }

  // Define columns for ResponsiveTable
  const columns: ColumnDef<any>[] = [
    {
      id: "date",
      header: "Date",
      essential: true,
      cell: (insurance) => new Date(insurance.date).toLocaleDateString("en-IN"),
    },
    {
      id: "name",
      header: "Insurance Description",
      essential: true,
      cell: (insurance) => <span className="font-medium">{insurance.name}</span>,
    },
    {
      id: "insurance_type",
      header: "Insurance Type",
      cell: (insurance) => insurance.insurance_type,
    },
    {
      id: "amount",
      header: "Amount",
      essential: true,
      cell: (insurance) => `₹${Number(insurance.amount).toLocaleString("en-IN")}`,
    },
    {
      id: "actions",
      header: "Action",
      essential: true,
      cell: (insurance) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-11 w-11 min-h-[44px] min-w-[44px]"
            onClick={() => { setSelectedInsurance(insurance); setIsDetailsOpen(true) }}
          >
            <Eye className="h-4 w-4" />
            <span className="sr-only">View</span>
          </Button>
          <EditInsuranceModal id={insurance.id} />
          <DeleteInsuranceModal id={insurance.id} />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
        <InsuranceFilter />
        <Button variant="outline" className="flex items-center gap-2 min-h-[44px]" onClick={handleExportCSV}>
          <DownloadIcon className="h-4 w-4" />
          Download
        </Button>
      </div>

      {loading ? (
        <div className="rounded-md border p-8 text-center text-sm text-gray-500">
          Loading...
        </div>
      ) : (
        <ResponsiveTable
          data={insurances}
          columns={columns}
          keyExtractor={(insurance) => insurance.id}
          enableExpand={true}
        />
      )}

      <div className="flex flex-col items-center justify-between gap-4 border-t px-4 py-4 sm:flex-row">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-2">
          <p className="text-sm text-gray-500">
            Showing {startIndex + 1} to {endIndex} of {count} entries
          </p>
          <Select value={itemsPerPage} onValueChange={setItemsPerPage}>
            <SelectTrigger className="h-11 min-h-[44px] w-[70px]">
              <SelectValue placeholder="10" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="5">5</SelectItem>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="50">50</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="min-h-[44px]"
            onClick={() => window.location.href = `/dashboard/insurance?type=${insuranceType}${searchQuery ? `&search=${searchQuery}` : ""}&page=${Math.max(currentPage - 1, 1)}`}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
            const pageNumber = i + 1
            return (
              <Button
                key={i}
                variant={currentPage === pageNumber ? "default" : "outline"}
                size="sm"
                className="min-h-[44px] min-w-[44px]"
                onClick={() => window.location.href = `/dashboard/insurance?type=${insuranceType}${searchQuery ? `&search=${searchQuery}` : ""}&page=${pageNumber}`}
              >
                {pageNumber}
              </Button>
            )
          })}
          {totalPages > 5 && <span>...</span>}
          <Button
            variant="outline"
            size="sm"
            className="min-h-[44px]"
            onClick={() => window.location.href = `/dashboard/insurance?type=${insuranceType}${searchQuery ? `&search=${searchQuery}` : ""}&page=${Math.min(currentPage + 1, totalPages)}`}
            disabled={currentPage === totalPages || totalPages === 0}
          >
            Next
          </Button>
        </div>
      </div>

      {selectedInsurance && (
        <InsuranceDetailsModal
          insurance={selectedInsurance}
          open={isDetailsOpen}
          onClose={() => { setIsDetailsOpen(false); setSelectedInsurance(null) }}
        />
      )}
    </div>
  )
}
