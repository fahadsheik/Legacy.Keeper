"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  UserCheck, 
  UserPlus, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Mail, 
  RefreshCw, 
  Eye, 
  Send,
  AlertTriangle,
  Calendar,
  Activity
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { useToast } from "@/hooks/use-toast";

interface Trustee {
  id: string;
  name: string;
  email: string;
  relationship: string;
  phone?: string;
  status: string;
  invitation_sent_at?: string;
  invitation_responded_at?: string;
  created_at: string;
}

interface Nominee {
  id: string;
  name: string;
  email: string;
  relationship: string;
  phone?: string;
  access_categories: string[];
  status: string;
  invitation_sent_at?: string;
  invitation_responded_at?: string;
  created_at: string;
}

interface EmailLog {
  id: string;
  recipient: string;
  subject: string;
  type: string;
  status: string;
  provider: string;
  sent_at: string;
  data: Record<string, any>;
}

interface InvitationStatusClientProps {
  trustees: Trustee[];
  nominees: Nominee[];
  emailLogs: EmailLog[];
}

export function InvitationStatusClient({ 
  trustees: initialTrustees, 
  nominees: initialNominees, 
  emailLogs 
}: InvitationStatusClientProps) {
  const [trustees, setTrustees] = useState(initialTrustees);
  const [nominees, setNominees] = useState(initialNominees);
  const [isResending, setIsResending] = useState<string | null>(null);
  const [selectedEmailLog, setSelectedEmailLog] = useState<EmailLog | null>(null);
  const { toast } = useToast();

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "accepted":
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-500" />;
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return <AlertTriangle className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "accepted":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getEmailStatusColor = (status: string) => {
    switch (status) {
      case "sent":
        return "bg-green-100 text-green-800";
      case "failed":
        return "bg-red-100 text-red-800";
      case "bounced":
        return "bg-orange-100 text-orange-800";
      case "delivered":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const handleResendInvitation = async (type: "trustee" | "nominee", id: string) => {
    setIsResending(id);
    try {
      const response = await fetch("/api/invitations/resend", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ type, id }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to resend invitation");
      }

      // Update the local state
      if (type === "trustee") {
        setTrustees(prev => prev.map(trustee => 
          trustee.id === id 
            ? { ...trustee, invitation_sent_at: data.invitation_sent_at, status: "pending" }
            : trustee
        ));
      } else {
        setNominees(prev => prev.map(nominee => 
          nominee.id === id 
            ? { ...nominee, invitation_sent_at: data.invitation_sent_at, status: "pending" }
            : nominee
        ));
      }

      toast({
        title: "Invitation Resent",
        description: data.message,
      });

    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to resend invitation",
        variant: "destructive",
      });
    } finally {
      setIsResending(null);
    }
  };

  const pendingTrustees = trustees.filter(t => t.status === "pending");
  const acceptedTrustees = trustees.filter(t => t.status === "accepted");
  const rejectedTrustees = trustees.filter(t => t.status === "rejected");

  const pendingNominees = nominees.filter(n => n.status === "pending");
  const acceptedNominees = nominees.filter(n => n.status === "accepted");
  const rejectedNominees = nominees.filter(n => n.status === "rejected");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Invitation Status</h1>
          <p className="text-gray-600">Track and manage trustee and nominee invitations</p>
        </div>
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-gray-500" />
          <Badge variant="outline">
            {pendingTrustees.length + pendingNominees.length} pending
          </Badge>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-yellow-500" />
              <div>
                <p className="text-sm font-medium">Pending</p>
                <p className="text-2xl font-bold">{pendingTrustees.length + pendingNominees.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <div>
                <p className="text-sm font-medium">Accepted</p>
                <p className="text-2xl font-bold">{acceptedTrustees.length + acceptedNominees.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-red-500" />
              <div>
                <p className="text-sm font-medium">Rejected</p>
                <p className="text-2xl font-bold">{rejectedTrustees.length + rejectedNominees.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-blue-500" />
              <div>
                <p className="text-sm font-medium">Emails Sent</p>
                <p className="text-2xl font-bold">{emailLogs.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="trustees" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="trustees" className="flex items-center gap-2">
            <UserCheck className="h-4 w-4" />
            Trustees ({trustees.length})
          </TabsTrigger>
          <TabsTrigger value="nominees" className="flex items-center gap-2">
            <UserPlus className="h-4 w-4" />
            Nominees ({nominees.length})
          </TabsTrigger>
          <TabsTrigger value="email-logs" className="flex items-center gap-2">
            <Mail className="h-4 w-4" />
            Email Logs ({emailLogs.length})
          </TabsTrigger>
        </TabsList>

        {/* Trustees Tab */}
        <TabsContent value="trustees">
          <Card>
            <CardHeader>
              <CardTitle>Trustee Invitations</CardTitle>
              <CardDescription>
                Manage and track trustee invitation status
              </CardDescription>
            </CardHeader>
            <CardContent>
              {trustees.length === 0 ? (
                <div className="text-center py-8">
                  <UserCheck className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No trustees invited</h3>
                  <p className="text-gray-500">Start by inviting trustees to manage your account.</p>
                </div>
              ) : (
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Relationship</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Invited</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {trustees.map((trustee) => (
                        <TableRow key={trustee.id}>
                          <TableCell className="font-medium">{trustee.name}</TableCell>
                          <TableCell>{trustee.email}</TableCell>
                          <TableCell>{trustee.relationship}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(trustee.status)}
                              <Badge className={getStatusColor(trustee.status)}>
                                {trustee.status}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            {trustee.invitation_sent_at ? (
                              <div className="text-sm">
                                <p>{format(new Date(trustee.invitation_sent_at), "MMM dd, yyyy")}</p>
                                <p className="text-gray-500">
                                  {formatDistanceToNow(new Date(trustee.invitation_sent_at), { addSuffix: true })}
                                </p>
                              </div>
                            ) : (
                              <span className="text-gray-400">Not sent</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {trustee.status === "pending" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleResendInvitation("trustee", trustee.id)}
                                  disabled={isResending === trustee.id}
                                >
                                  {isResending === trustee.id ? (
                                    <RefreshCw className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <Send className="h-3 w-3" />
                                  )}
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Nominees Tab */}
        <TabsContent value="nominees">
          <Card>
            <CardHeader>
              <CardTitle>Nominee Invitations</CardTitle>
              <CardDescription>
                Manage and track nominee invitation status
              </CardDescription>
            </CardHeader>
            <CardContent>
              {nominees.length === 0 ? (
                <div className="text-center py-8">
                  <UserPlus className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No nominees invited</h3>
                  <p className="text-gray-500">Start by inviting nominees to access your account.</p>
                </div>
              ) : (
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Relationship</TableHead>
                        <TableHead>Access</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Invited</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {nominees.map((nominee) => (
                        <TableRow key={nominee.id}>
                          <TableCell className="font-medium">{nominee.name}</TableCell>
                          <TableCell>{nominee.email}</TableCell>
                          <TableCell>{nominee.relationship}</TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1">
                              {nominee.access_categories.length > 0 ? (
                                nominee.access_categories.map((category) => (
                                  <Badge key={category} variant="outline" className="text-xs">
                                    {category}
                                  </Badge>
                                ))
                              ) : (
                                <span className="text-gray-400 text-sm">No access</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {getStatusIcon(nominee.status)}
                              <Badge className={getStatusColor(nominee.status)}>
                                {nominee.status}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            {nominee.invitation_sent_at ? (
                              <div className="text-sm">
                                <p>{format(new Date(nominee.invitation_sent_at), "MMM dd, yyyy")}</p>
                                <p className="text-gray-500">
                                  {formatDistanceToNow(new Date(nominee.invitation_sent_at), { addSuffix: true })}
                                </p>
                              </div>
                            ) : (
                              <span className="text-gray-400">Not sent</span>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {nominee.status === "pending" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleResendInvitation("nominee", nominee.id)}
                                  disabled={isResending === nominee.id}
                                >
                                  {isResending === nominee.id ? (
                                    <RefreshCw className="h-3 w-3 animate-spin" />
                                  ) : (
                                    <Send className="h-3 w-3" />
                                  )}
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Email Logs Tab */}
        <TabsContent value="email-logs">
          <Card>
            <CardHeader>
              <CardTitle>Email Activity Log</CardTitle>
              <CardDescription>
                Track all invitation emails sent from your account
              </CardDescription>
            </CardHeader>
            <CardContent>
              {emailLogs.length === 0 ? (
                <div className="text-center py-8">
                  <Mail className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No email activity</h3>
                  <p className="text-gray-500">Email logs will appear here when invitations are sent.</p>
                </div>
              ) : (
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Recipient</TableHead>
                        <TableHead>Subject</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Provider</TableHead>
                        <TableHead>Sent</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {emailLogs.map((log) => (
                        <TableRow key={log.id}>
                          <TableCell className="font-medium">{log.recipient}</TableCell>
                          <TableCell className="max-w-xs truncate">{log.subject}</TableCell>
                          <TableCell>
                            <Badge variant="outline">
                              {log.type.replace('_', ' ')}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge className={getEmailStatusColor(log.status)}>
                              {log.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="capitalize">{log.provider}</TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <p>{format(new Date(log.sent_at), "MMM dd, HH:mm")}</p>
                              <p className="text-gray-500">
                                {formatDistanceToNow(new Date(log.sent_at), { addSuffix: true })}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => setSelectedEmailLog(log)}
                                >
                                  <Eye className="h-3 w-3" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                  <DialogTitle>Email Log Details</DialogTitle>
                                  <DialogDescription>
                                    Detailed information about this email
                                  </DialogDescription>
                                </DialogHeader>
                                {selectedEmailLog && (
                                  <div className="space-y-4">
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <label className="text-sm font-medium text-gray-500">Recipient</label>
                                        <p>{selectedEmailLog.recipient}</p>
                                      </div>
                                      <div>
                                        <label className="text-sm font-medium text-gray-500">Status</label>
                                        <div className="flex items-center gap-2 mt-1">
                                          <Badge className={getEmailStatusColor(selectedEmailLog.status)}>
                                            {selectedEmailLog.status}
                                          </Badge>
                                        </div>
                                      </div>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium text-gray-500">Subject</label>
                                      <p>{selectedEmailLog.subject}</p>
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                      <div>
                                        <label className="text-sm font-medium text-gray-500">Type</label>
                                        <p className="capitalize">{selectedEmailLog.type.replace('_', ' ')}</p>
                                      </div>
                                      <div>
                                        <label className="text-sm font-medium text-gray-500">Provider</label>
                                        <p className="capitalize">{selectedEmailLog.provider}</p>
                                      </div>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium text-gray-500">Sent At</label>
                                      <p>{format(new Date(selectedEmailLog.sent_at), "MMMM dd, yyyy 'at' HH:mm:ss")}</p>
                                    </div>
                                    {Object.keys(selectedEmailLog.data).length > 0 && (
                                      <div>
                                        <label className="text-sm font-medium text-gray-500">Additional Data</label>
                                        <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                                          <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                                            {JSON.stringify(selectedEmailLog.data, null, 2)}
                                          </pre>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </DialogContent>
                            </Dialog>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}