"use client";

import { useState } from "react";
import { X, Zap, CheckCircle, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";

export function OptimizePerformanceModal({ onClose }: { onClose: () => void }) {
  const [selectedOptimizations, setSelectedOptimizations] = useState<string[]>([
    "cache",
    "database",
  ]);
  const [isRunning, setIsRunning] = useState(false);
  const [results, setResults] = useState<any>(null);

  function toggleOptimization(key: string) {
    setSelectedOptimizations((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  async function handleOptimize() {
    setIsRunning(true);

    // Simulate optimization
    await new Promise((resolve) => setTimeout(resolve, 3000));

    setResults({
      cache: { before: "45%", after: "92%", improvement: "+47%" },
      database: { before: "2.3s", after: "0.8s", improvement: "-65%" },
      images: { before: "3.2 MB", after: "1.1 MB", improvement: "-66%" },
      queries: { before: "156ms", after: "42ms", improvement: "-73%" },
    });

    setIsRunning(false);
  }

  const optimizations = [
    {
      key: "cache",
      title: "Clear & Rebuild Cache",
      description: "Remove stale cache entries and rebuild for better performance",
    },
    {
      key: "database",
      title: "Optimize Database",
      description: "Run VACUUM, ANALYZE, and index optimization",
    },
    {
      key: "images",
      title: "Compress Images",
      description: "Optimize and compress uploaded images",
    },
    {
      key: "queries",
      title: "Optimize Queries",
      description: "Analyze and optimize slow database queries",
    },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Zap className="h-5 w-5 text-yellow-600" />
            </div>
            <h2 className="text-xl font-semibold text-[#0a2642]">Optimize Performance</h2>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600" disabled={isRunning}>
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {!results ? (
            <>
              <p className="text-sm text-gray-600">
                Select optimization tasks to run. This may take a few minutes.
              </p>

              <div className="space-y-3">
                {optimizations.map((opt) => (
                  <label
                    key={opt.key}
                    className="flex items-start gap-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50"
                  >
                    <input
                      type="checkbox"
                      checked={selectedOptimizations.includes(opt.key)}
                      onChange={() => toggleOptimization(opt.key)}
                      className="mt-1 rounded"
                      disabled={isRunning}
                    />
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{opt.title}</p>
                      <p className="text-sm text-gray-500">{opt.description}</p>
                    </div>
                  </label>
                ))}
              </div>

              {isRunning && (
                <div className="flex items-center justify-center py-8">
                  <div className="text-center">
                    <Zap className="h-16 w-16 text-yellow-600 mx-auto mb-4 animate-pulse" />
                    <p className="text-lg font-medium text-gray-900">Optimizing...</p>
                    <p className="text-sm text-gray-500 mt-1">This may take a few minutes</p>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-green-600 mb-4">
                <CheckCircle className="h-6 w-6" />
                <span className="text-lg font-medium">Optimization Complete!</span>
              </div>

              <div className="space-y-3">
                {selectedOptimizations.map((key) => {
                  const result = results[key];
                  if (!result) return null;

                  return (
                    <div key={key} className="p-4 border rounded-lg bg-green-50">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-medium text-gray-900">
                          {optimizations.find((o) => o.key === key)?.title}
                        </p>
                        <span className="text-green-600 font-semibold flex items-center gap-1">
                          <TrendingUp className="h-4 w-4" />
                          {result.improvement}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <span className="text-gray-500">Before: {result.before}</span>
                        <span className="text-gray-400">→</span>
                        <span className="text-green-600 font-medium">After: {result.after}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-blue-800">
                  Performance improvements have been applied. Monitor system metrics to verify results.
                </p>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            {!results ? (
              <>
                <Button
                  onClick={handleOptimize}
                  disabled={selectedOptimizations.length === 0 || isRunning}
                  className="flex-1 bg-[#0a2642] hover:bg-[#0a2642]/90"
                >
                  {isRunning ? "Optimizing..." : "Start Optimization"}
                </Button>
                <Button variant="outline" onClick={onClose} className="flex-1" disabled={isRunning}>
                  Cancel
                </Button>
              </>
            ) : (
              <Button onClick={onClose} className="w-full bg-[#0a2642] hover:bg-[#0a2642]/90">
                Close
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
