"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, TrendingUp } from "lucide-react";

type Feature = {
  id: string;
  name: string;
};

export function RollOutUpdatesModal({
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
  const [formData, setFormData] = useState({
    rolloutPercentage: "100",
    targetGroups: "",
    releaseNotes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feature?.id) return;

    setLoading(true);
    try {
      const response = await fetch("/api/admin/features/rollout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          featureId: feature.id,
          ...formData,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to roll out update");
      }

      setFormData({ rolloutPercentage: "100", targetGroups: "", releaseNotes: "" });
      onSuccess();
      onClose();
    } catch (error: any) {
      alert(error.message || "Failed to roll out update");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Roll Out Updates
          </DialogTitle>
          <DialogDescription>
            {feature?.name ? `Deploy updates for: ${feature.name}` : "Configure feature rollout"}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="percentage">Rollout Percentage</Label>
            <div className="flex items-center gap-2">
              <Input
                id="percentage"
                type="number"
                min="0"
                max="100"
                value={formData.rolloutPercentage}
                onChange={(e) =>
                  setFormData({ ...formData, rolloutPercentage: e.target.value })
                }
                required
              />
              <span className="text-sm text-gray-500">%</span>
            </div>
            <p className="text-xs text-gray-500">
              Percentage of users who will receive this update
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="targetGroups">Target Groups (Optional)</Label>
            <Input
              id="targetGroups"
              value={formData.targetGroups}
              onChange={(e) => setFormData({ ...formData, targetGroups: e.target.value })}
              placeholder="e.g., beta-testers, premium-users"
            />
            <p className="text-xs text-gray-500">
              Comma-separated list of user groups
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="releaseNotes">Release Notes</Label>
            <Textarea
              id="releaseNotes"
              value={formData.releaseNotes}
              onChange={(e) => setFormData({ ...formData, releaseNotes: e.target.value })}
              placeholder="Describe what's new in this update..."
              rows={4}
            />
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="bg-[#0a2642] hover:bg-[#0a2642]/90">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Rolling Out...
                </>
              ) : (
                "Roll Out Update"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
