import SupportInfoCard from "@/components/admin/SupportInfoCard";
import SupportInquiry from "@/components/admin/SupportInquiry";
import { createClient } from "@/utils/supabase/server";
import { notFound } from "next/navigation";

export default async function SupportCasePage({ params }: { params: { caseId: string } }) {
  const supabase = createClient()
  const { data: supportCase, error: caseerror } = await supabase.from("support_cases")
    .select("*")
    .eq("id", params.caseId)
    .single()
  
  if (!supportCase || caseerror) {
    return notFound()
  }

  const { data: student, error: studenterror } = await supabase
    .from("students")
    .select("*")
    .eq("id", supportCase.student)
    .single()
  
  if (studenterror) {
    console.error("Error fetching student data:", studenterror)
  }
  
  return (
    <div className="py-6 px-20 min-h-screen">
      <div className="pb-4 border-b">
        <h1 className="font-normal text-2xl">
          Supportsak #{supportCase.id}
        </h1>
      </div>
      <div className="grid grid-cols-2 gap-6 mt-4">
        <SupportInquiry supportCase={supportCase} student={student} />
        <SupportInfoCard supportCase={supportCase} student={student} />
      </div>
    </div>
  )
}