
export const dynamic = "force-dynamic"

import { trpc } from "@/server/api/trpc/server";
import { Skeleton } from "@/components/ui/skeleton";
import { isAdmin } from "@/utils/supabase/auth";
import CompanyListingsTable from "@/components/user/CompanyListingsTable";

export default async function CompaniesPage() {
  try {
    // Fetch companies using server-side tRPC
    const companies = await trpc.companies.getAll();

    // Check if the current user is an admin
    const adminStatus = await isAdmin();

    // Calculate stats for the header
    const totalCompanies = companies?.length || 0;
    const keyAccounts =
      companies?.filter((company) => company.key_account)?.length || 0;

    return (
      <div className="flex flex-col min-h-screen max-w-screen">
        <div className="bg-white py-8 px-4 md:px-8 shadow-sm">
          <div className="container mx-auto">
            <h1 className="text-3xl font-bold mb-4">Bedrifter</h1>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-tpBlue/5 rounded-lg p-4">
                <p className="text-sm text-gray-500">Totalt antall bedrifter</p>
                <p className="text-3xl font-bold">{totalCompanies}</p>
              </div>
              <div className="bg-tpBlue/5 rounded-lg p-4">
                <p className="text-sm text-gray-500">Key accounts</p>
                <p className="text-3xl font-bold">{keyAccounts}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Pass server-fetched data to client component */}
        <CompanyListingsTable
          companies={companies || []}
          isAdmin={adminStatus}
        />
      </div>
    );
  } catch (error) {
    console.error("Error loading companies:", error);
    return (
      <div className="flex flex-col min-h-screen max-w-screen bg-white">
        {/* Error state UI */}
        <div className="container mx-auto px-4 py-16 text-center">
          <h2 className="text-2xl font-bold mb-4">Noe gikk galt</h2>
          <p className="mb-8">
            Det oppstod en feil ved lasting av bedrifter. Vennligst prøv igjen
            senere.
          </p>
        </div>
      </div>
    );
  }
}
