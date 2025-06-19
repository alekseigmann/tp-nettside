"use server";

import { trpc } from "@/server/api/trpc/server";
import { isAdmin } from "@/utils/supabase/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Building, Edit, ArrowLeft } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";

type CompanyDetailPageProps = {
  params: { id: string };
};

export default async function CompanyDetailPage({
  params,
}: CompanyDetailPageProps) {
  try {
    // Parse company ID
    const companyId = Number.parseInt(params.id);
    if (isNaN(companyId)) {
      return notFound();
    }

    // Fetch company data
    const company = await trpc.companies.getOne(companyId);
    if (!company) {
      return notFound();
    }

    // Check if the current user is an admin
    const adminStatus = await isAdmin();

    // Fetch responsible student data if responsible is set
    let responsible = null;
    if (company.responsible) {
      const responsibleStudent = await trpc.students.getProfile({
        userId: company.responsible,
      });
      responsible = responsibleStudent;
    }

    return (
      <div className="flex flex-col min-h-screen max-w-screen">
        <div className="bg-white py-8 px-4 md:px-8 shadow-sm">
          <div className="container mx-auto">
            <div className="flex items-center gap-2 mb-6">
              <Link href="/bedrifter">
                <Button variant="ghost" size="sm" className="gap-1">
                  <ArrowLeft className="h-4 w-4" /> Tilbake til bedrifter
                </Button>
              </Link>
            </div>

            <div className="flex flex-col md:flex-row gap-6 items-start">
              {/* Company logo */}
              <div className="w-24 h-24 md:w-32 md:h-32 relative bg-gray-100 rounded-lg flex items-center justify-center">
                {company.logo_url ? (
                  <Image
                    src={company.logo_url}
                    alt={`${company.company_name} logo`}
                    fill
                    className="object-contain p-2"
                  />
                ) : (
                  <Building className="w-12 h-12 text-gray-400" />
                )}
              </div>

              {/* Company info */}
              <div className="flex-1">
                <div className="flex flex-col md:flex-row md:items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold">{company.company_name}</h1>
                  {company.key_account && (
                    <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-200 flex items-center gap-1 w-fit">
                      <Star className="w-3 h-3" />
                      Key Account
                    </Badge>
                  )}
                  {adminStatus && (
                    <Link href={`/bedrifter/rediger/${company.id}`}>
                      <Button variant="outline" size="sm" className="gap-1">
                        <Edit className="h-4 w-4" /> Rediger
                      </Button>
                    </Link>
                  )}
                </div>

                {adminStatus && (
                  <p className="text-gray-500 mb-4">
                    Org.nr: {company.org_number}
                  </p>
                )}

                {company.description && (
                  <div className="mb-6">
                    <h2 className="text-lg font-semibold mb-2">Om bedriften</h2>
                    <p className="text-gray-700">{company.description}</p>
                  </div>
                )}

                {responsible && (
                  <div>
                    <h2 className="text-lg font-semibold mb-2">
                      Kontaktperson
                    </h2>
                    <p className="text-gray-700">
                      {responsible.firstname} {responsible.surname}
                      {responsible.email && ` • ${responsible.email}`}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Additional sections could be added here, like events or job listings related to this company */}
      </div>
    );
  } catch (error) {
    console.error("Error in company detail page:", error);
    return notFound();
  }
}
