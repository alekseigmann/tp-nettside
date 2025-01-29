import { Button } from "@/components/ui/button";
import { createClient } from "@/utils/supabase/server";
import Link from "next/link";
import { redirect } from "next/navigation";

export default function InnerRoot() {
  return (
    <div className="flex flex-col items-center space-y-4 min-h-screen">
      <p className="text-3xl mt-10">Admin page</p>
      <div className="flex flex-row justify-center p-10 rounded-lg text-tpGreen bg-white shadow-md w-2/3">
        Her kommer admin dashboard
      </div>
    </div>
  );
}
