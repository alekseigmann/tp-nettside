import { SupportCase } from "@/app/global";
import SupportWrapper from "@/components/admin/SupportWrapper";
import { createClient } from "@/utils/supabase/server";

export default async function Support() {
      const supabase = createClient()

      const { data: cases, error } = await supabase
            .from("support_cases")
            .select(`
                  id,
                  created_at,
                  type,
                  status,
                  last_response,
                  student_data:student (firstname,surname),
                  responsible_data:responsible (firstname,surname)
            `)     
      
      if (error) {
            return error
      }

      return (
            <div className="p-10 min-h-screen">
                  <SupportWrapper initialCases={cases as SupportCase[]}/>
            </div>
      )
}