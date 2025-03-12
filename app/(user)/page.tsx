import { Student } from "@/app/global";
import { Footer } from "@/app/components/Footer";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import "quill/dist/quill.snow.css";

export default async function Home() {
  const supabase = createClient();

  const { data, error } = await supabase.auth.getUser();
  // if (error || !data?.user) {
  //   redirect('/login')
  // }

  const { data: student, error: studenterror } = await supabase
    .from("Student")
    .select("*")
    .eq("id", data.user ? data.user.id : null)
    .single();

  if (studenterror) {
    console.log("eroorrrr");
  }

  return (
    <div className="flex flex-col space-y-4 min-h-screen">
      <p>{data.user ? data.user.id : null}</p>
      <p>{student ? student.firstname : ""}</p>
    </div>
  );
}
