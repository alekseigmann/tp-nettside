import { Footer } from "@/components/Footer";
import { createClient } from "@/utils/supabase/server";
import { redirect } from 'next/navigation'
import { Student } from "@/app/global"


export default async function Home() {
  const supabase = createClient()

  const { data, error } = await supabase.auth.getUser()
  // if (error || !data?.user) {
  //   redirect('/login')
  // }

  const {data: student, error: studenterror} = await supabase.from('students').select('*').eq("id", data.user ? data.user.id : null).single()
  if(studenterror) {
    console.log("eroorrrr")
  }
  console.log(student)
  
  return (
  <div className="min-h-screen">
    {data.user ? data.user.id : null}
  </div>
  );
}
