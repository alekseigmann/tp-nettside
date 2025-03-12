import Companycard from "@/app/components/admin/companycard";
import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation";

export default async function CompanyDetails({
  params,
}: {
  params: { companyName: string };
}) {
  const supabase = createClient();

  // Decode the company name (it might be URL-encoded)
  const orgNumber = decodeURIComponent(params.companyName);

  const { data: company, error } = await supabase
    .from("Company")
    .select("*")
    .eq("org_number", orgNumber)
    .single();

  const { data: contacts, error: contacterror } = await supabase
    .from("CompanyContactPerson")
    .select("*")
    .eq("company", orgNumber);

  const { data: tpmembers, error: tperror } = await supabase
    .from("TPMember")
    .select("*");

  const { data: comments, error: comnebterror } = await supabase
    .from("Comment")
    .select("*")
    .eq("company", company.org_number);

  const user = supabase.auth.getUser();

  if (error || !company) {
    notFound();
  }

  return (
    <div className="flex flex-col min-h-screen m-4">
      <Companycard
        company={company}
        contacts={contacts ? contacts : []}
        tpmembers={tpmembers ? tpmembers : []}
        comments={comments ? comments : []}
        user={(await user).data.user}
      />
    </div>
  );
}
