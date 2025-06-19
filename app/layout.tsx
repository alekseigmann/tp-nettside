import { Toaster } from "@/components/ui/sonner";
import { TRPCProvider } from "@/server/api/trpc/client";
import "@/style/globals.css";
import { getUserData } from "@/utils/auth-helpers";
import localFont from "next/font/local";
import { Footer } from "../components/Footer";
import Navbar from "../components/Navbar";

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
  const { user, student, isAdmin } = await getUserData();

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
      <body className="bg-tpBg">
        <TRPCProvider>
          <Navbar student={student} user={user} isAdmin={isAdmin} />
          <main className="min-h-screen pt-20">{children}</main>
          <Footer />
          <Toaster richColors />
        </TRPCProvider>
      </body>
    </html>
  );
}
