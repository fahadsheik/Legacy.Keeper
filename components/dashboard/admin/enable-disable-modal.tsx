"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, ToggleLeft } from "lucide-react";

type Feature = {
  id: string;
  name: string;
  status: string;
};

export function EnableDisableModal({
  feature,
  open,
  onClose,
  onSuccess,
}: {
  feature: Feature | null;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("enabled");

  useEffect(() => {
    if (feature) {
      setStatus(feature.status || "enabled");
    }
  }, [feature]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feature?.id) return;

    setLoading(true);
    try {
      const response = await fetch("/api/admin/features/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          featureId: feature.id,
          status,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to update feature");
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      alert(error.message || "Failed to update feature");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ToggleLeft className="h-5 w-5" />
            Enable/Disable Feature
          </DialogTitle>
          <DialogDescription>
            {feature?.name ? `Update status for: ${feature.name}` : "Select feature status"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="status">Feature Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger id="status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="enabled">Enabled</SelectItem>
                <SelectItem value="disabled">Disabled</SelectItem>
                <SelectItem value="beta">Beta</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-gray-500">
              {status === "enabled" && "Feature will be available to all users"}
              {status === "disabled" && "Feature will be hidden from all users"}
              {status === "beta" && "Feature will be available to beta testers only"}
            </p>
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="bg-[#0a2642] hover:bg-[#0a2642]/90">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Status"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
