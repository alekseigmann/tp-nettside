import type { Metadata } from "next";
import localFont from "next/font/local";
import "@/style/globals.css";
import { TRPCProvider } from "@/server/api/trpc/client";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { Footer } from "../components/Footer";
import Navbar from "../components/Navbar";

const geistSans = localFont({
  src: "../fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "../fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const supabase = createClient();

  const { data, error } = await supabase.auth.getUser();

  // if (!data?.user?.id) {
  //   redirect('/login');
  // }

  const { data: student, error: studentError } = await supabase
    .from("students")
    .select("*")
    .eq("id", data.user ? data.user.id : null)
    .single();
  console.log("dette er student", student);

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-tpBg`}
      >
        <TRPCProvider>
          <Navbar student={student} />
          {children}
          <Footer />
        </TRPCProvider>
      </body>
    </html>
  );
}
