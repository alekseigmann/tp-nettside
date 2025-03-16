import { Footer } from "../../components/Footer";
import Admin_navbar from "../../components/admin/Admin_navbar";
import { createClient } from "@/utils/supabase/server";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { redirect } from "next/navigation";
import "@/style/globals.css";

const geistSans = localFont({
  src: "../../components/fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "../../components/fonts/GeistMonoVF.woff",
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
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getUser();

  // Debug authentication status
  console.log(
    "Admin Auth status:",
    data?.user ? "Signed in as " + data.user.email : "Not signed in"
  );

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
      console.error("Error fetching student data in admin:", err);
    }
  }

  //Students that are only users will not have access to all the urls in this
  // if (student.role === "user") {
  //   redirect("/");
  // }

  return (
    <html>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-tpBg`}
      >
        <Admin_navbar student={student} user={data?.user} />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}
