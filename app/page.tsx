import { Footer } from "@/components/Footer";
import { createClient } from "@/utils/supabase/server";
import { redirect } from 'next/navigation'

export default async function Home() {
  const supabase = createClient()

  // const { data, error } = await supabase.auth.getUser()
  // if (error || !data?.user) {
  //   redirect('/login')
  // }
  return (
  <div className="min-h-screen">
    Halla
  </div>
  );
}
