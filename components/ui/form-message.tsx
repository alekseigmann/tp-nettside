import React from "react";

export type Message = {
  error?: string;
  success?: string;
};

export function FormMessage({ message }: { message?: Message }) {
  if (!message) {
    return null;
  }

  const { error, success } = message;

  if (!error && !success) {
    return null;
  }

  return (
    <div className="mt-2">
      {error && (
        <p className="text-red-500 text-sm flex gap-1">
          <span>⚠️</span>
          <span>{error}</span>
        </p>
      )}
      {success && (
        <p className="text-green-500 text-sm flex gap-1">
          <span>✓</span>
          <span>{success}</span>
        </p>
      )}
    </div>
  );
}
