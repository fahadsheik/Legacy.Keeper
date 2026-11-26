"use client"

import { useState, useEffect } from "react"
import { Download, Filter, Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { RequestFilter } from "./request-filter"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Badge } from "@/components/ui/badge"
import { exportToCSV } from "@/utils/csv-export"
import { getPocketBase } from "@/lib/pocketbase/client"
import { toast } from "@/components/ui/use-toast"
import { format, isAfter, isBefore, parseISO } from "date-fns"
import type { FilterOptions } from "@/types/request"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Pagination } from "@/components/ui/pagination"
import { RequestDetailModal } from "./request-detail-modal"
import { RejectReasonModal } from "./reject-reason-modal"
import { ApprovalNotesModal } from "./approval-notes-modal"
import { useSuccessModal } from "@/components/providers/success-modal-provider"

interface RequestReceivedTableProps {
  requests: any[]
  refreshRequests: () => void
}

export function RequestReceivedTable({ requests, refreshRequests }: RequestReceivedTableProps) {
  const [requestsData, setRequestsData] = useState<any[]>(requests)
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedRequests, setSelectedRequests] = useState<string[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState("5")
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [showApproveModal, setShowApproveModal] = useState(false)
  const [filters, setFilters] = useState<FilterOptions>({ status: "all" })
  const [activeFilters, setActiveFilters] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const { showSuccess, showDeleteConfirm } = useSuccessModal()

  useEffect(() => { setRequestsData(requests) }, [requests])

  const applyFilters = (data: any[]) => {
    return data.filter((request) => {
      if (filters.status !== "all" && request.status !== filters.status) return false
      if (filters.dateRange?.from || filters.dateRange?.to) {
        const requestDate = parseISO(request.created_at)
        if (filters.dateRange.from && isBefore(requestDate, filters.dateRange.from)) return false
        if (filters.dateRange.to && isAfter(requestDate, filters.dateRange.to)) return false
      }
      return true
    })
  }

  useEffect(() => {
    const newActiveFilters: string[] = []
    if (filters.status !== "all") newActiveFilters.push(`Status: ${filters.status}`)
    if (filters.dateRange?.from) newActiveFilters.push(`From: ${format(filters.dateRange.from, "dd/MM/yyyy")}`)
    if (filters.dateRange?.to) newActiveFilters.push(`To: ${format(filters.dateRange.to, "dd/MM/yyyy")}`)
    setActiveFilters(newActiveFilters)
  }, [filters])

  const filteredRequests = applyFilters(
    requestsData
      .filter(
        (r) =>
          r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          r.sender?.email?.toLowerCase().includes(searchQuery.toLowerCase()),
      )
      .sort((a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()),
  )

  const totalPages = Math.ceil(filteredRequests.length / Number.parseInt(itemsPerPage))
  const startIndex = (currentPage - 1) * Number.parseInt(itemsPerPage)
  const endIndex = startIndex + Number.parseInt(itemsPerPage)
  const currentRequests = filteredRequests.slice(startIndex, endIndex)

  useEffect(() => { setCurrentPage(1) }, [filters, searchQuery, itemsPerPage])

  const handleSelectAll = () => {
    setSelectedRequests(
      selectedRequests.length === currentRequests.length ? [] : currentRequests.map((r) => r.id),
    )
  }

  const handleSelectRequest = (id: string) => {
    setSelectedRequests((prev) =>
      prev.includes(id) ? prev.filter((rid) => rid !== id) : [...prev, id],
    )
  }

  const handleViewRequest = (request: any) => {
    setSelectedRequest(request)
    setShowDetailModal(true)
  }

  const handleConfirmReject = async () => {
    if (!selectedRequest) return
    setLoading(true)
    try {
      const res = await fetch("/api/requests/update-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request_id: selectedRequest.id, status: "rejected" }),
      })
      if (!res.ok) throw new Error("Failed to update status")
      refreshRequests()
      setShowRejectModal(false)
      setShowDetailModal(false)
      showSuccess("Request Successfully Rejected")
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to reject request.", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmApprove = async () => {
    if (!selectedRequest) return
    setLoading(true)
    try {
      const res = await fetch("/api/requests/update-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request_id: selectedRequest.id, status: "approved" }),
      })
      if (!res.ok) throw new Error("Failed to update status")
      refreshRequests()
      setShowApproveModal(false)
      setShowDetailModal(false)
      showSuccess("Request Successfully Approved")
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Failed to approve request.", variant: "destructive" })
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteRequest = (request: any) => {
    showDeleteConfirm("Are you sure you want to Delete this Request?", async () => {
      try {
        const pb = getPocketBase()
        await pb.collection("requests").delete(request.id)
        setRequestsData((prev) => prev.filter((r) => r.id !== request.id))
        showSuccess("Request Deleted Successfully")
      } catch (error: any) {
        toast({ title: "Error", description: error.message || "Failed to delete request.", variant: "destructive" })
      }
    })
  }

  const clearFilter = (filterType: string) => {
    if (filterType.startsWith("Status:")) setFilters({ ...filters, status: "all" })
    else if (filterType.startsWith("From:")) setFilters({ ...filters, dateRange: { from: undefined, to: filters.dateRange?.to } })
    else if (filterType.startsWith("To:")) setFilters({ ...filters, dateRange: { from: filters.dateRange?.from, to: undefined } })
  }

  return (
    <>
      <div className="space-y-4">
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
            <Input type="search" placeholder="Search" className="w-full pl-8" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          <div className="flex items-center gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="h-9">
                  <Filter className="mr-2 h-4 w-4" />
                  Filters
                  {activeFilters.length > 0 && (
                    <span className="ml-1 rounded-full bg-primary px-1.5 py-0.5 text-xs text-white">{activeFilters.length}</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-0" align="end">
                <RequestFilter filters={filters} onFilterChange={setFilters} onClose={() => {}} />
              </PopoverContent>
            </Popover>
            <Button variant="outline" size="sm" className="h-9" onClick={() => exportToCSV(filteredRequests, "requests_received.csv")}>
              <Download className="mr-2 h-4 w-4" /> Download
            </Button>
          </div>
        </div>

        {activeFilters.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 px-4">
            <span className="text-sm text-muted-foreground">Active filters:</span>
            {activeFilters.map((filter, index) => (
              <Badge key={index} variant="outline" className="flex items-center gap-1">
                {filter}
                <Button variant="ghost" size="icon" className="h-4 w-4 p-0 hover:bg-transparent" onClick={() => clearFilter(filter)}>
                  <X className="h-3 w-3" />
                </Button>
              </Badge>
            ))}
            <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => setFilters({ status: "all", dateRange: { from: undefined, to: undefined } })}>
              Clear all
            </Button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b text-left text-sm font-medium text-gray-500">
                <th className="px-4 py-3">
                  <Checkbox checked={selectedRequests.length === currentRequests.length && currentRequests.length > 0} onCheckedChange={handleSelectAll} aria-label="Select all" />
                </th>
                <th className="px-4 py-3">Request Title</th>
                <th className="px-4 py-3">Email Id</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Comment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {currentRequests.length > 0 ? (
                currentRequests.map((request) => (
                  <tr key={request.id} className="border-b text-sm hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <Checkbox checked={selectedRequests.includes(request.id)} onCheckedChange={() => handleSelectRequest(request.id)} />
                    </td>
                    <td className="px-4 py-3">{request.title}</td>
                    <td className="px-4 py-3">{request.sender?.email || request.email}</td>
                    <td className="px-4 py-3">₹{Number(request.amount).toLocaleString()}</td>
                    <td className="px-4 py-3">{request.comment || "N/A"}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${
                        request.status === "approved" ? "bg-green-100 text-green-800"
                        : request.status === "rejected" ? "bg-red-100 text-red-800"
                        : "bg-yellow-100 text-yellow-800"
                      }`}>
                        {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleViewRequest(request)}>
                          <Search className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" onClick={() => handleDeleteRequest(request)}>
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-500">No requests found</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t px-4 py-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <p className="text-sm text-gray-500">
              Showing {startIndex + 1} to {Math.min(endIndex, filteredRequests.length)} of {filteredRequests.length} entries
            </p>
            <Select value={itemsPerPage} onValueChange={setItemsPerPage}>
              <SelectTrigger className="h-8 w-[70px]"><SelectValue placeholder="10" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="5">5</SelectItem>
                <SelectItem value="10">10</SelectItem>
                <SelectItem value="25">25</SelectItem>
                <SelectItem value="50">50</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
        </div>
      </div>

      {selectedRequest && (
        <RequestDetailModal
          request={{
            ...selectedRequest,
            userName: selectedRequest.sender?.name || "User",
            email: selectedRequest.sender?.email || selectedRequest.email,
            date: format(parseISO(selectedRequest.created_at), "dd-MM-yyyy"),
            transactionType: selectedRequest.transaction_type || "Investment",
            details: selectedRequest.details || "No details provided",
            attachment: selectedRequest.attachment_url || "/placeholder.svg",
          }}
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          onReject={() => setShowRejectModal(true)}
          onApprove={() => setShowApproveModal(true)}
        />
      )}

      <RejectReasonModal isOpen={showRejectModal} onClose={() => setShowRejectModal(false)} onConfirm={handleConfirmReject} />
      <ApprovalNotesModal isOpen={showApproveModal} onClose={() => setShowApproveModal(false)} onConfirm={handleConfirmApprove} />
    </>
  )
}
