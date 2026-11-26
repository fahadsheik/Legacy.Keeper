"use client";

import { useState } from "react";
import { X, Play, Database, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function RunBackupModal({ onClose }: { onClose: () => void }) {
  const [backupType, setBackupType] = useState("full");
  const [includeFiles, setIncludeFiles] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);

  async function handleRunBackup() {
    setIsRunning(true);
    setProgress(0);

    // Simulate backup progress
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 500);

    const response = await fetch("/api/admin/maintenance/backup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        backupType,
        includeFiles,
      }),
    });

    if (response.ok) {
      setTimeout(() => {
        alert("Backup completed successfully!");
        onClose();
      }, 5500);
    } else {
      clearInterval(interval);
      setIsRunning(false);
      alert("Backup failed");
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-lg w-full">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Database className="h-5 w-5 text-green-600" />
            </div>
            <h2 className="text-xl font-semibold text-[#0a2642]">Run Backup Now</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600" disabled={isRunning}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {!isRunning ? (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Backup Type
                </label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="full"
                      checked={backupType === "full"}
                      onChange={(e) => setBackupType(e.target.value)}
                      className="rounded-full"
                    />
                    <span className="text-sm">Full Backup - Complete database and files</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="incremental"
                      checked={backupType === "incremental"}
                      onChange={(e) => setBackupType(e.target.value)}
                      className="rounded-full"
                    />
                    <span className="text-sm">Incremental - Only changes since last backup</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="database"
                      checked={backupType === "database"}
                      onChange={(e) => setBackupType(e.target.value)}
                      className="rounded-full"
                    />
                    <span className="text-sm">Database Only - Exclude user files</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="includeFiles"
                  checked={includeFiles}
                  onChange={(e) => setIncludeFiles(e.target.checked)}
                  className="rounded"
                  disabled={backupType === "database"}
                />
                <label htmlFor="includeFiles" className="text-sm text-gray-700">
                  Include uploaded files and documents
                </label>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
                <p className="text-sm text-blue-800">
                  Estimated time: {backupType === "full" ? "5-10 minutes" : backupType === "incremental" ? "2-5 minutes" : "3-7 minutes"}
                </p>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-center py-8">
                <div className="text-center">
                  <Database className="h-16 w-16 text-blue-600 mx-auto mb-4 animate-pulse" />
                  <p className="text-lg font-medium text-gray-900">Backup in Progress...</p>
                  <p className="text-sm text-gray-500 mt-1">{progress}% complete</p>
                </div>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                />
              </div>

              {progress === 100 && (
                <div className="flex items-center justify-center gap-2 text-green-600">
                  <CheckCircle className="h-5 w-5" />
                  <span className="font-medium">Backup completed successfully!</span>
                </div>
              )}
            </div>
          )}

          <div className="flex gap-3 pt-4">
            {!isRunning ? (
              <>
                <Button onClick={handleRunBackup} className="flex-1 bg-[#0a2642] hover:bg-[#0a2642]/90">
                  <Play className="mr-2 h-4 w-4" />
                  Start Backup
                </Button>
                <Button variant="outline" onClick={onClose} className="flex-1">
                  Cancel
                </Button>
              </>
            ) : (
              <Button variant="outline" onClick={onClose} className="w-full" disabled={progress < 100}>
                {progress < 100 ? "Backup Running..." : "Close"}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
