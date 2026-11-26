"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { 
  Users, 
  DollarSign, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Eye, 
  Edit,
  Ban,
  Play,
  Search,
  Filter,
  Download,
  Plus,
  CreditCard,
  AlertTriangle
} from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

interface Affiliate {
  id: string;
  referral_code: string;
  commission_rate: number;
  total_referrals: number;
  total_commission_earned: number;
  pending_commission: number;
  paid_commission: number;
  status: string;
  payment_method?: string;
  payment_details: Record<string, any>;
  notes?: string;
  created_at: string;
  updated_at: string;
  user: {
    name: string;
    email: string;
    phone?: string;
  };
  affiliate_referrals: Array<{
    id: string;
    commission_amount: number;
    commission_status: string;
    created_at: string;
  }>;
}

interface Payout {
  id: string;
  amount: number;
  payout_method: string;
  status: string;
  processed_at?: string;
  created_at: string;
  affiliate: {
    referral_code: string;
    user: {
      name: string;
      email: string;
    };
  };
}

interface SummaryStats {
  totalAffiliates: number;
  activeAffiliates: number;
  totalCommissionPaid: number;
  pendingCommission: number;
}

interface AdminRole {
  name: string;
  permissions: Record<string, any>;
}

interface AffiliatesClientProps {
  affiliates: Affiliate[];
  recentPayouts: Payout[];
  summaryStats: SummaryStats;
  userRole?: AdminRole;
}

export function AffiliatesClient({ 
  affiliates: initialAffiliates, 
  recentPayouts, 
  summaryStats,
  userRole 
}: AffiliatesClientProps) {
  const [affiliates, setAffiliates] = useState(initialAffiliates);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedAffiliate, setSelectedAffiliate] = useState<Affiliate | null>(null);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);
  const [payoutDialog, setPayoutDialog] = useState<{ open: boolean; affiliate: Affiliate | null }>({
    open: false,
    affiliate: null
  });
  const [payoutAmount, setPayoutAmount] = useState("");
  const [payoutMethod, setPayoutMethod] = useState("");
  const [payoutNotes, setPayoutNotes] = useState("");

  const { toast } = useToast();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "inactive":
        return <Clock className="h-4 w-4 text-gray-500" />;
      case "suspended":
        return <Ban className="h-4 w-4 text-red-500" />;
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800";
      case "inactive":
        return "bg-gray-100 text-gray-800";
      case "suspended":
        return "bg-red-100 text-red-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPayoutStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "processing":
        return "bg-blue-100 text-blue-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "failed":
        return "bg-red-100 text-red-800";
      case "cancelled":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const filteredAffiliates = affiliates.filter((affiliate) => {
    const matchesSearch = 
      affiliate.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      affiliate.user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      affiliate.referral_code.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || affiliate.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = async (affiliateId: string, newStatus: string) => {
    setIsProcessing(affiliateId);
    try {
      const response = await fetch("/api/admin/affiliates/update-status", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ affiliateId, status: newStatus }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to update status");
      }

      // Update local state
      setAffiliates(prev => prev.map(affiliate => 
        affiliate.id === affiliateId 
          ? { ...affiliate, status: newStatus, updated_at: new Date().toISOString() }
          : affiliate
      ));

      toast({
        title: "Status Updated",
        description: `Affiliate status changed to ${newStatus}`,
      });

    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to update status",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(null);
    }
  };

  const handleApprovePayout = async () => {
    if (!payoutDialog.affiliate || !payoutAmount || !payoutMethod) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(payoutDialog.affiliate.id);
    try {
      const response = await fetch("/api/admin/affiliates/approve-payout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          affiliateId: payoutDialog.affiliate.id,
          amount: parseFloat(payoutAmount),
          payoutMethod,
          notes: payoutNotes,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to approve payout");
      }

      // Update local state
      setAffiliates(prev => prev.map(affiliate => 
        affiliate.id === payoutDialog.affiliate!.id 
          ? { 
              ...affiliate, 
              pending_commission: affiliate.pending_commission - parseFloat(payoutAmount),
              paid_commission: affiliate.paid_commission + parseFloat(payoutAmount),
              updated_at: new Date().toISOString()
            }
          : affiliate
      ));

      setPayoutDialog({ open: false, affiliate: null });
      setPayoutAmount("");
      setPayoutMethod("");
      setPayoutNotes("");

      toast({
        title: "Payout Approved",
        description: `Payout of $${payoutAmount} has been approved for processing`,
      });

    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to approve payout",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(null);
    }
  };

  const canApprovePayouts = userRole?.permissions?.all || userRole?.permissions?.affiliates?.includes?.("approve_payouts") || true;
  const canEditAffiliates = userRole?.permissions?.all || userRole?.permissions?.affiliates?.includes?.("write") || true;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Affiliate Program</h1>
          <p className="text-gray-600">Manage affiliate partners and commission payouts</p>
        </div>
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-gray-500" />
          <Badge variant="outline">
            {summaryStats.activeAffiliates} active affiliates
          </Badge>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-500" />
              <div>
                <p className="text-sm font-medium">Total Affiliates</p>
                <p className="text-2xl font-bold">{summaryStats.totalAffiliates}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <div>
                <p className="text-sm font-medium">Active Affiliates</p>
                <p className="text-2xl font-bold">{summaryStats.activeAffiliates}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-green-500" />
              <div>
                <p className="text-sm font-medium">Total Paid</p>
                <p className="text-2xl font-bold">${summaryStats.totalCommissionPaid.toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-yellow-500" />
              <div>
                <p className="text-sm font-medium">Pending Commission</p>
                <p className="text-2xl font-bold">${summaryStats.pendingCommission.toFixed(2)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="affiliates" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="affiliates" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Affiliates ({affiliates.length})
          </TabsTrigger>
          <TabsTrigger value="payouts" className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Recent Payouts ({recentPayouts.length})
          </TabsTrigger>
        </TabsList>

        {/* Affiliates Tab */}
        <TabsContent value="affiliates">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Affiliate Partners</CardTitle>
                  <CardDescription>
                    Manage affiliate accounts and track performance
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Export
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* Filters */}
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search affiliates..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-full sm:w-[180px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                    <SelectItem value="suspended">Suspended</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Affiliates Table */}
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Affiliate</TableHead>
                      <TableHead>Referral Code</TableHead>
                      <TableHead>Total Referrals</TableHead>
                      <TableHead>Commission Earned</TableHead>
                      <TableHead>Pending</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAffiliates.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center py-8">
                          <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No affiliates found</h3>
                          <p className="text-gray-500">
                            {searchQuery || statusFilter !== "all"
                              ? "Try adjusting your filters to see more affiliates."
                              : "No affiliate partners have been registered yet."}
                          </p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredAffiliates.map((affiliate) => (
                        <TableRow key={affiliate.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{affiliate.user.name}</p>
                              <p className="text-sm text-gray-500">{affiliate.user.email}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <code className="bg-gray-100 px-2 py-1 rounded text-sm">
                              {affiliate.referral_code}
                            </code>
                          </TableCell>
                          <TableCell>{affiliate.total_referrals}</TableCell>
                          <TableCell>${affiliate.total_commission_earned.toFixed(2)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              ${affiliate.pending_commission.toFixed(2)}
                              {affiliate.pending_commission > 0 && canApprovePayouts && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    setPayoutDialog({ open: true, affiliate });
                                    setPayoutAmount(affiliate.pending_commission.toString());
                                  }}
                                >
                                  <CreditCard className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(affiliate.status)}
                              <Badge className={getStatusColor(affiliate.status)}>
                                {affiliate.status}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button 
                                    variant="ghost" 
                                    size="sm"
                                    onClick={() => setSelectedAffiliate(affiliate)}
                                  >
                                    <Eye className="h-3 w-3" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-2xl">
                                  <DialogHeader>
                                    <DialogTitle>Affiliate Details</DialogTitle>
                                    <DialogDescription>
                                      View detailed information about this affiliate
                                    </DialogDescription>
                                  </DialogHeader>
                                  {selectedAffiliate && (
                                    <div className="space-y-4">
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <Label className="text-sm font-medium text-gray-500">Name</Label>
                                          <p>{selectedAffiliate.user.name}</p>
                                        </div>
                                        <div>
                                          <Label className="text-sm font-medium text-gray-500">Email</Label>
                                          <p>{selectedAffiliate.user.email}</p>
                                        </div>
                                      </div>
                                      <div className="grid grid-cols-2 gap-4">
                                        <div>
                                          <Label className="text-sm font-medium text-gray-500">Referral Code</Label>
                                          <code className="bg-gray-100 px-2 py-1 rounded text-sm">
                                            {selectedAffiliate.referral_code}
                                          </code>
                                        </div>
                                        <div>
                                          <Label className="text-sm font-medium text-gray-500">Commission Rate</Label>
                                          <p>{selectedAffiliate.commission_rate}%</p>
                                        </div>
                                      </div>
                                      <div className="grid grid-cols-3 gap-4">
                                        <div>
                                          <Label className="text-sm font-medium text-gray-500">Total Referrals</Label>
                                          <p className="text-lg font-semibold">{selectedAffiliate.total_referrals}</p>
                                        </div>
                                        <div>
                                          <Label className="text-sm font-medium text-gray-500">Total Earned</Label>
                                          <p className="text-lg font-semibold">${selectedAffiliate.total_commission_earned.toFixed(2)}</p>
                                        </div>
                                        <div>
                                          <Label className="text-sm font-medium text-gray-500">Pending</Label>
                                          <p className="text-lg font-semibold">${selectedAffiliate.pending_commission.toFixed(2)}</p>
                                        </div>
                                      </div>
                                      {selectedAffiliate.notes && (
                                        <div>
                                          <Label className="text-sm font-medium text-gray-500">Notes</Label>
                                          <p className="text-sm">{selectedAffiliate.notes}</p>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </DialogContent>
                              </Dialog>
                              
                              {canEditAffiliates && (
                                <>
                                  {affiliate.status === "active" ? (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleStatusChange(affiliate.id, "suspended")}
                                      disabled={isProcessing === affiliate.id}
                                    >
                                      <Ban className="h-3 w-3" />
                                    </Button>
                                  ) : (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleStatusChange(affiliate.id, "active")}
                                      disabled={isProcessing === affiliate.id}
                                    >
                                      <Play className="h-3 w-3" />
                                    </Button>
                                  )}
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payouts Tab */}
        <TabsContent value="payouts">
          <Card>
            <CardHeader>
              <CardTitle>Recent Payouts</CardTitle>
              <CardDescription>
                Track commission payouts to affiliate partners
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Affiliate</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recentPayouts.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8">
                          <CreditCard className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No payouts yet</h3>
                          <p className="text-gray-500">Commission payouts will appear here once processed.</p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      recentPayouts.map((payout) => (
                        <TableRow key={payout.id}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{payout.affiliate.user.name}</p>
                              <p className="text-sm text-gray-500">{payout.affiliate.referral_code}</p>
                            </div>
                          </TableCell>
                          <TableCell>${payout.amount.toFixed(2)}</TableCell>
                          <TableCell className="capitalize">{payout.payout_method}</TableCell>
                          <TableCell>
                            <Badge className={getPayoutStatusColor(payout.status)}>
                              {payout.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {format(new Date(payout.created_at), "MMM dd, yyyy")}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Payout Approval Dialog */}
      <Dialog open={payoutDialog.open} onOpenChange={(open) => setPayoutDialog({ open, affiliate: null })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Payout</DialogTitle>
            <DialogDescription>
              Process commission payout for {payoutDialog.affiliate?.user.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="amount">Payout Amount</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                value={payoutAmount}
                onChange={(e) => setPayoutAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="method">Payout Method</Label>
              <Select value={payoutMethod} onValueChange={setPayoutMethod}>
                <SelectTrigger>
                  <SelectValue placeholder="Select payout method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                  <SelectItem value="paypal">PayPal</SelectItem>
                  <SelectItem value="stripe">Stripe</SelectItem>
                  <SelectItem value="check">Check</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                value={payoutNotes}
                onChange={(e) => setPayoutNotes(e.target.value)}
                placeholder="Add any notes about this payout..."
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button 
                variant="outline" 
                onClick={() => setPayoutDialog({ open: false, affiliate: null })}
              >
                Cancel
              </Button>
              <Button 
                onClick={handleApprovePayout}
                disabled={!payoutAmount || !payoutMethod || isProcessing === payoutDialog.affiliate?.id}
              >
                {isProcessing === payoutDialog.affiliate?.id ? "Processing..." : "Approve Payout"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}