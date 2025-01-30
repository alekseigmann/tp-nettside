import { Student, SupportCase } from "@/app/global"

type CardProps = {
  supportCase: SupportCase
  student: Student
}

export default function SupportInquiry({ supportCase, student}: CardProps) {
  return (
    <div className="bg-tpPink">
      chat
    </div>
  )
}