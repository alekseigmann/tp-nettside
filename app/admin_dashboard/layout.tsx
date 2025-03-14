import { Footer } from "../../components/Footer";
import Admin_navbar from "../../components/admin/Admin_navbar";
import { createClient } from "@/utils/supabase/server";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { redirect } from "next/navigation";
import "@/style/globals.css";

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
  test,
}: {
  children: React.ReactNode;
  test: string;
}) {
  const supabase = createClient();

  const { data, error } = await supabase.auth.getUser();

  const { data: student, error: studentError } = await supabase
    .from("students")
    .select("*")
    .eq("id", data.user ? data.user.id : null)
    .single();

  //Students that are only users will not have access to all the urls in this
  // if (student.role === "user") {
  //   redirect("/");
  // }

  return (
    <html>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-tpBg`}
      >
        <Admin_navbar student={student} />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
