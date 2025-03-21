"use client";

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: number | string;
  className?: string;
}

export function LoadingSpinner({ size = 24, className }: LoadingSpinnerProps) {
  return (
    <Loader2
      className={cn("animate-spin text-tpBlue", className)}
      size={size}
    />
  );
}

export function FullPageLoader() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-white/80 z-50">
      <div className="flex flex-col items-center gap-2">
        <LoadingSpinner size={40} />
        <p className="text-tpBlue font-medium">Laster inn...</p>
      </div>
    </div>
  );
}
