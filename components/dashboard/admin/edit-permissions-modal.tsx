"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";

type Role = {
  id: string;
  name: string;
  description?: string;
  permissions?: any;
};

export function EditPermissionsModal({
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
  const [permissions, setPermissions] = useState("");

  useEffect(() => {
    if (role) {
      const perms = role.permissions || {};
      const permsStr = typeof perms === "string" ? perms : JSON.stringify(perms, null, 2);
      setPermissions(permsStr);
    }
  }, [role]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role) return;

    setLoading(true);

    try {
      // Validate JSON
      JSON.parse(permissions);

      const response = await fetch("/api/admin/roles/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roleId: role.id,
          permissions,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to update permissions");
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      if (error instanceof SyntaxError) {
        alert("Invalid JSON format. Please check your permissions syntax.");
      } else {
        alert(error.message || "Failed to update permissions");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Permissions</DialogTitle>
          <DialogDescription>
            Update permissions for role: <span className="font-semibold">{role?.name}</span>
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="permissions">Permissions (JSON)</Label>
            <Textarea
              id="permissions"
              value={permissions}
              onChange={(e) => setPermissions(e.target.value)}
              rows={12}
              className="font-mono text-xs"
            />
            <div className="text-xs text-gray-500 space-y-1">
              <p>Examples:</p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li>Full access: {`{"all": true}`}</li>
                <li>Read only: {`{"users": "read", "reports": "read"}`}</li>
                <li>Write access: {`{"users": "write", "reports": "write"}`}</li>
              </ul>
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="bg-[#0a2642] hover:bg-[#0a2642]/90">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
