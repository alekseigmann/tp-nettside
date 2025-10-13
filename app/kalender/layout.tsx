import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Kalender | TP",
  description: "Kalender for Trondhjems Publisistiske Selskab",
};

export default function KalenderLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
