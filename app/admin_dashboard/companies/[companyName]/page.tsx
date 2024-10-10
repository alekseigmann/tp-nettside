import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation"; // To handle cases where the company doesn't exist

export default async function CompanyDetails({ params }: { params: { companyName: string } }) {
    const supabase = createClient();

    // Decode the company name (it might be URL-encoded)
    const companyName = decodeURIComponent(params.companyName);

    // Fetch the company information from the database
    const { data: company, error } = await supabase
        .from("companies")
        .select("*")
        .eq("company_name", companyName)
        .single(); // Ensure we get one result

    if (error || !company) {
        notFound(); // Show a 404 page if the company is not found
    }

    return (
        <div className="flex flex-col min-h-screen items-center justify-center">
            <h1 className="text-3xl font-bold">{company.company_name}</h1>
            <p className="text-lg">Contact Person: {company.contact_person}</p>
            <p className="text-lg">Responsible: {company.responsible}</p>
            <p className="text-lg">Additional Information: {company.additional_info}</p>
        </div>
    );
}
