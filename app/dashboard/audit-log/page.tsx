import { getPocketBase } from "@/lib/pocketbase/client";
import { getUserFromCookie } from "@/lib/pocketbase/auth";
import { redirect } from "next/navigation";
import { AuditLogClient } from "@/components/dashboard/audit-log/audit-log-client";

export const dynamic = 'force-dynamic';

export default async function AuditLogPage() {
  const user = await getUserFromCookie();

  if (!user) {
    redirect("/");
  }

  // Mock audit log data (in real app, this would come from database)
  const auditLogs = [
    {
      id: "1",
      action: "LOGIN",
      description: "User logged in successfully",
      ipAddress: "192.168.1.100",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
      status: "SUCCESS",
      details: { method: "email" }
    },
    {
      id: "2",
      action: "CREATE_TRANSACTION",
      description: "Created new transaction: Grocery Shopping",
      ipAddress: "192.168.1.100",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
      status: "SUCCESS",
      details: { amount: 150.50, type: "Paid" }
    },
    {
      id: "3",
      action: "ADD_NOMINEE",
      description: "Added new nominee: John Smith",
      ipAddress: "192.168.1.100",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
      status: "SUCCESS",
      details: { nomineeEmail: "john.smith@example.com" }
    },
    {
      id: "4",
      action: "UPLOAD_DOCUMENT",
      description: "Uploaded document to Family Vault",
      ipAddress: "192.168.1.100",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
      status: "SUCCESS",
      details: { fileName: "insurance_policy.pdf", size: "2.3 MB" }
    },
    {
      id: "5",
      action: "UPDATE_PROFILE",
      description: "Updated profile information",
      ipAddress: "192.168.1.100",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3), // 3 days ago
      status: "SUCCESS",
      details: { fields: ["phone", "name"] }
    },
    {
      id: "6",
      action: "FAILED_LOGIN",
      description: "Failed login attempt",
      ipAddress: "203.0.113.1",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 4), // 4 days ago
      status: "FAILED",
      details: { reason: "Invalid password" }
    },
    {
      id: "7",
      action: "DELETE_TRANSACTION",
      description: "Deleted transaction: Old Receipt",
      ipAddress: "192.168.1.100",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5), // 5 days ago
      status: "SUCCESS",
      details: { transactionId: "tx_123456" }
    },
    {
      id: "8",
      action: "CHANGE_PASSWORD",
      description: "Password changed successfully",
      ipAddress: "192.168.1.100",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7), // 1 week ago
      status: "SUCCESS",
      details: {}
    }
  ];

  return <AuditLogClient auditLogs={auditLogs as any} />;
}