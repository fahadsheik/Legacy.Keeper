"use client";

import { useState } from "react";
import { X, Calendar, Clock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ScheduleMaintenanceModal({ onClose }: { onClose: () => void }) {
  const [taskName, setTaskName] = useState("");
  const [taskType, setTaskType] = useState("Backup");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [duration, setDuration] = useState("");
  const [impact, setImpact] = useState("Medium");
  const [notifyUsers, setNotifyUsers] = useState(true);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    const response = await fetch("/api/admin/maintenance/schedule", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        taskName,
        taskType,
        scheduledDate,
        scheduledTime,
        duration: parseInt(duration),
        impact,
        notifyUsers,
      }),
    });

    if (response.ok) {
      alert("Maintenance scheduled successfully!");
      onClose();
    } else {
      alert("Failed to schedule maintenance");
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Calendar className="h-5 w-5 text-blue-600" />
            </div>
            <h2 className="text-xl font-semibold text-[#0a2642]">Schedule Maintenance</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Task Name
            </label>
            <input
              type="text"
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="e.g., Database Backup"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Task Type
            </label>
            <select
              value={taskType}
              onChange={(e) => setTaskType(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
            >
              <option value="Backup">Backup</option>
              <option value="Security Patch">Security Patch</option>
              <option value="Performance Optimization">Performance Optimization</option>
              <option value="System Update">System Update</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Scheduled Date
              </label>
              <input
                type="date"
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Scheduled Time
              </label>
              <input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="w-full px-3 py-2 border rounded-md"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Duration (minutes)
            </label>
            <input
              type="number"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
              placeholder="e.g., 30"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Impact Level
            </label>
            <select
              value={impact}
              onChange={(e) => setImpact(e.target.value)}
              className="w-full px-3 py-2 border rounded-md"
            >
              <option value="Low">Low - No downtime expected</option>
              <option value="Medium">Medium - Minimal service disruption</option>
              <option value="High">High - Service will be unavailable</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="notifyUsers"
              checked={notifyUsers}
              onChange={(e) => setNotifyUsers(e.target.checked)}
              className="rounded"
            />
            <label htmlFor="notifyUsers" className="text-sm text-gray-700">
              Send notification to all users about scheduled maintenance
            </label>
          </div>

          {impact === "High" && (
            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
              <AlertTriangle className="h-5 w-5 text-red-600 mt-0.5" />
              <div className="text-sm text-red-800">
                <p className="font-medium">High Impact Warning</p>
                <p>This maintenance will cause service downtime. Users will be notified in advance.</p>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button type="submit" className="flex-1 bg-[#0a2642] hover:bg-[#0a2642]/90">
              Schedule Maintenance
            </Button>
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
