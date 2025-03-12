import type { SupportCase } from "@/app/global";
import SupportTable from "@/app/components/admin/SupportTable";
import { createClient } from "@/utils/supabase/server";
import { useEffect, useState } from "react";

export default async function Support() {
  const supabase = createClient();

  const { data: cases, error } = await supabase
          .from("SupportCase")
          .select("*")
          .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    return <div>Noe gikk galt</div>;
  }

  return (
    <div className="min-h-screen p-4">
      <h1 className="flex flex-row w-full items-center justify-center text-3xl font-semi m-10">
        Supportsaker
      </h1>
      <SupportTable cases={cases} />
    </div>
  );
}
