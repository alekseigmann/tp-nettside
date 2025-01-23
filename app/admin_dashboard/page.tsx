import { Button } from "@/components/ui/button";
import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { redirect } from 'next/navigation'



export default function InnerRoot() {


  return (
  <div className="flex flex-col items-center space-y-4 min-h-screen">
    <p className="text-3xl mt-10">Admin page</p>
    <div className="flex flex-row p-10 rounded-lg bg-white shadow-md w-2/3">
      <Button>Ny stillingsannonse</Button>
    </div>
  </div>
  );
}
