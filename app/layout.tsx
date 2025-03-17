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
import { trpc } from "@/server/api/trpc/server";
import { getUserData } from "@/utils/auth-helpers";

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
  // Use the cached helper function to get user data and student info
  const { user, student, isAuthenticated } = await getUserData();

  // Get the trpc context
  const trpcContext = await createTRPCContext({ headers: new Headers() });
  const trpcCaller = createCaller(trpcContext);

  // Debug authentication status
  console.log(
    "Auth status:",
    user ? "Signed in as " + user.email : "Not signed in"
  );

  // Check if the user is an admin using tRPC
  let isAdmin = false;
  if (user?.id) {
    try {
      isAdmin = await trpcCaller.admin.isAdmin();
    } catch (err) {
      console.error("Error checking admin status:", err);
    }
  }

  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
        <meta
          name="title"
          content="Teknologiportalen | IT-studentene i Trondheim"
        />
        <meta
          name="description"
          content="TP arrangerer bedriftspresentasjoner, kurs, sosiale events og annet for IT-studentene i Trondheim."
        />
        <meta
          name="keywords"
          content="NTNU, Bedriftspresentasjon, IT, studie, Trondheim, student, arrangement, bedrift"
        />
      </head>
      <body>
        <TRPCProvider>
          <Navbar student={student} user={user} isAdmin={isAdmin} />
          <main className="min-h-screen pt-24">{children}</main>
          <Footer />
          <Toaster richColors position="top-right" />
        </TRPCProvider>
      </body>
    </html>
  );
}
