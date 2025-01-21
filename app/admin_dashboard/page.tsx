import { createClient } from "@/utils/supabase/server";
import { redirect } from 'next/navigation'



export default function InnerRoot() {


  return (
  <div className="flex flex-col items-center justify-center space-y-4 min-h-screen">
    <p className="text-3xl"></p>
  </div>
  );
}
