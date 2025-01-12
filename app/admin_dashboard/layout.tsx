import { redirect } from 'next/navigation';
import { createClient } from '@/utils/supabase/server';
import Admin_navbar from '@/components/admin/Admin_navbar';
import { Footer } from '@/components/Footer';
import type { Metadata } from "next";
import localFont from "next/font/local";
import '@/style/globals.css';





export default async function RootLayout({
  children,
  test,
}: {
  children: React.ReactNode;
  test: string;
}) {
  const supabase = createClient();

  const { data, error } = await supabase.auth.getUser();

  const {data: student, error: studentError} = await supabase.from('students').select('*').eq('id', data.user ? data.user.id : null ).single()

  //Students that is not admin will not have access to the admin pages, this needs to change if tp or something in that lane 
  if(student.role !== 'admin') {
    redirect('/')
  }

  return (
    <html>
      <body>
        <Admin_navbar student={student} />
        <main>{children}</main>
        <Footer />
      </body>
    </html>
  );
}