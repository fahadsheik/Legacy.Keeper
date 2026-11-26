"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Loader2, AlertTriangle } from "lucide-react";

type Role = {
  id: string;
  name: string;
};

export function DeactivateUserModal({
  role,
  open,
  onClose,
  onSuccess,
}: {
  role: Role | null;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [loading, setLoading] = useState(false);

  const handleDeactivate = async () => {
    if (!role) return;

    setLoading(true);
    try {
      const response = await fetch("/api/admin/roles/deactivate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roleId: role.id }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to deactivate role");
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      alert(error.message || "Failed to deactivate role");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-orange-600">
            <AlertTriangle className="h-5 w-5" />
            Deactivate Role
          </DialogTitle>
          <DialogDescription>
            Are you sure you want to deactivate the role{" "}
            <span className="font-semibold">{role?.name}</span>?
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <p className="text-sm text-orange-800 font-medium mb-2">
              Warning: This will affect:
            </p>
            <ul className="text-sm text-orange-700 space-y-1 list-disc list-inside">
              <li>All users assigned to this role</li>
              <li>Access permissions for those users</li>
              <li>Role-based features and functionality</li>
            </ul>
          </div>

          <p className="text-sm text-gray-600">
            Users with this role will lose their associated permissions. You can reactivate this role later if needed.
          </p>

          <div className="flex gap-3 justify-end pt-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button
              onClick={handleDeactivate}
              disabled={loading}
              className="bg-orange-600 hover:bg-orange-700 text-white"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Deactivating...
                </>
              ) : (
                "Deactivate Role"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
