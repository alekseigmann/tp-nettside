import Companycard from "@/components/admin/companycard";
import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation"; 

export default async function CompanyDetails({ params }: { params: { companyName: string } }) {
    const supabase = createClient();

    // Decode the company name (it might be URL-encoded)
    const orgNumber = decodeURIComponent(params.companyName);

    
    const { data: company, error } = await supabase
        .from("companies")
        .select("*")
        .eq("org_number", orgNumber)
        .single();
        
    const { data: contacts, error: contacterror } = await supabase
        .from("company_contact_person")
        .select("*")
        .eq("company", orgNumber)

    if (error || !company) {
        notFound();
    }

    return (
        <div className="flex flex-col min-h-screen m-4">
            <Companycard company={company} contacts={contacts ? contacts : []}></Companycard>
        </div>
    );
}
