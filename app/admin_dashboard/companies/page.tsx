import CompanyFilter from "@/app/components/admin/Company_filter";
import { createClient } from "@/utils/supabase/server";

export default async function Companies() {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("Company")
    .select("*");

  if (error) {
    return error;
  }

  const { data: tpmembers, error: tpmembersError } = await supabase
    .from("TPMember")
    .select("*");

  const { data: contactpersons, error: contacterror } = await supabase
    .from("CompanyContactPerson")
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
