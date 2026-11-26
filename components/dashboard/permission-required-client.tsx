"use client";
import PermissionRequired from "./permission-required";
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";

interface PermissionRequiredClientProps {
  missingSections: string[];
  nomineeEmail?: string;
  nomineeName?: string;
}

export default function PermissionRequiredClient({ missingSections, nomineeEmail, nomineeName }: PermissionRequiredClientProps) {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleRequestAccess = async (sections: string[], message: string) => {
    setLoading(true);
    try {
      if (!nomineeEmail) {
        toast({
          title: "Error",
          description: "Nominee email not found.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }
      const res = await fetch("/api/request-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nomineeEmail,
          nomineeName,
          requestedSections: sections,
          message,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        toast({
          title: "✓ Request Sent Successfully",
          description: "Your trustee will review your access request and respond soon.",
          variant: "default",
        });
      } else {
        toast({
          title: "Failed to Send Request",
          description: data?.error || "An error occurred. Please try again.",
          variant: "destructive",
        });
      }
    } catch (e) {
      toast({
        title: "Network Error",
        description: "Unable to send request. Please check your connection and try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <PermissionRequired
      missingSections={missingSections}
      onRequest={handleRequestAccess}
      loading={loading}
    />
  );
} 