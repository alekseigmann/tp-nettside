import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { CompanyForm } from "@/components/forms/CompanyForm";
import { isAdmin } from "@/utils/supabase/auth";

export default async function NewCompanyPage() {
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

  return (
    <div className="container mx-auto py-10">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Opprett ny bedrift</h1>
        <div className="bg-white rounded-lg shadow p-6">
          <CompanyForm />
        </div>
      </div>
    </div>
  );
}
