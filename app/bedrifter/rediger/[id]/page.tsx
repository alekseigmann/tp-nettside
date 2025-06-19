import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { CompanyForm } from "@/components/forms/CompanyForm";
import { trpc } from "@/server/api/trpc/server";
import { isAdmin } from "@/utils/supabase/auth";

type EditCompanyPageProps = {
  params: { id: string };
};

export default async function EditCompanyPage({
  params,
}: EditCompanyPageProps) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/sign-in");
  }

  // Check if user is admin
  const adminStatus = await isAdmin();
  if (!adminStatus) {
    return redirect("/unauthorized");
  }

  // Fetch company data
  const companyId = Number.parseInt(params.id);
  if (isNaN(companyId)) {
    return redirect("/bedrifter");
  }

  const company = await trpc.companies.getOne(companyId);
  if (!company) {
    return redirect("/bedrifter");
  }

  return (
    <div className="container mx-auto py-10">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Rediger bedrift</h1>
        <div className="bg-white rounded-lg shadow p-6">
          <CompanyForm initialData={company} />
        </div>
      </div>
    </div>
  );
}
