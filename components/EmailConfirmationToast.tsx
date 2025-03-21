"use client";

import { useEffect } from "react";
import { toast } from "sonner";

export default function EmailConfirmationToast() {
  useEffect(() => {
    // Show toast notification when component mounts
    toast.success("E-post bekreftet!", {
      description:
        "Din konto er nå aktivert og du har full tilgang til plattformen.",
      duration: 6000, // Show for 6 seconds
    });
  }, []);

  // This component doesn't render anything visible
  return null;
}
