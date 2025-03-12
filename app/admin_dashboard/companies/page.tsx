import { Company } from "@/app/global";
import CompanyListItem from "@/app/components/admin/CompanyListItem";
import CompanyFilter from "@/app/components/admin/Company_filter";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { createClient } from "@/utils/supabase/server";
import {
  JSXElementConstructor,
  ReactElement,
  ReactNode,
  ReactPortal,
} from "react";

export default async function Companies() {
  const supabase = createClient();

  const { data, error } = await supabase.from("companies").select("*");

  if (error) {
    return error;
  }

  const { data: tpmembers, error: tpmembersError } = await supabase
    .from("tp_members")
    .select("*");

  const { data: contactpersons, error: contacterror } = await supabase
    .from("company_contact_person")
    .select("*");

  if (tpmembersError || contacterror) {
    return tpmembersError;
  }

  return (
    <div className="flex flex-col min-h-screen max-w-screen">
      <CompanyFilter
        companies={data}
        tpmembers={tpmembers}
        contacts={contactpersons}
      />
    </div>
  );
}
