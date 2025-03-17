import type { Metadata } from "next";
import localFont from "next/font/local";
import "@/style/globals.css";
import { TRPCProvider } from "@/server/api/trpc/client";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { Footer } from "../components/Footer";
import Navbar from "../components/Navbar";
import { Toaster } from "@/components/ui/sonner";
import { createCaller } from "@/server/api/root";
import { createTRPCContext } from "@/server/api/trpc/init";

const geistSans = localFont({
  src: "../components/fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "../components/fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = await createClient();
  const trpc = createCaller(
    await createTRPCContext({ headers: new Headers() })
  );

  const { data, error } = await supabase.auth.getUser();

  // Debug authentication status
  console.log(
    "Auth status:",
    data?.user ? "Signed in as " + data.user.email : "Not signed in"
  );

  // Only query the student data if a user is authenticated
  let student = null;
  if (data?.user?.id) {
    try {
      const { data: studentData, error: studentError } = await supabase
        .from("Student")
        .select("*")
        .eq("id", data.user.id)
        .single();

      if (!studentError) {
        student = studentData;
      }
    } catch (err) {
      console.error("Error fetching student data:", err);
    }
  }

  // Check if the user is an admin using tRPC
  let isAdmin = false;
  if (data?.user?.id) {
    try {
      isAdmin = await trpc.admin.isAdmin();
    } catch (err) {
      console.error("Error checking admin status:", err);
    }
  }

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen flex flex-col`}
      >
        <TRPCProvider>
          <Navbar student={student} user={data?.user} isAdmin={isAdmin} />
          <main className="flex-grow pt-24">{children}</main>
          <Footer />
          <Toaster />
        </TRPCProvider>
      </body>
    </html>
  );
}
