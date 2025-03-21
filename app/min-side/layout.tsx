import type { Metadata } from "next";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Min Side | Teknologiporten",
  description: "Din personlige side hos Teknologiporten",
};

export default async function MinSideLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <main className="min-h-screen bg-white pt-16">{children}</main>
    </>
  );
}
