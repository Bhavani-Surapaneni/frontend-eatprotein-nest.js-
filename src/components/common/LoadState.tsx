import React from "react";

/** Loading spinner / error banner shown above a list while it comes from the API. */
export default function LoadState({
  status,
  error,
  onRetry,
  empty,
}: {
  status: "idle" | "loading" | "succeeded" | "failed";
  error?: string | null;
  onRetry?: () => void;
  /** Shown when loading succeeded with no rows. */
  empty?: boolean;
}) {
  if (status === "loading") {
    return (
      <div className="flex items-center justify-center py-10 text-gray-600">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-emerald-500 mr-3" />
        Loading…
      </div>
    );
  }
  if (status === "failed") {
    return (
      <div className="my-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center justify-between">
        <span>{error || "Could not load data."}</span>
        {onRetry && (
          <button onClick={onRetry} className="ml-4 rounded-md bg-red-600 px-3 py-1 text-white hover:bg-red-700">
            Retry
          </button>
        )}
      </div>
    );
  }
  if (status === "succeeded" && empty) {
    return <div className="py-10 text-center text-gray-500">No records yet.</div>;
  }
  return null;
}
