import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Kalender | TP",
  description: "Kalender for Trondhjems Publisistiske Selskab",
};

export default function KalenderLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
