import { Student, SupportCase } from "@/app/global";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";

type CardProps = {
  student: Student;
  supportCase: SupportCase;
};

export default function SupportInfoCard({ student, supportCase }: CardProps) {
  return (
    <div className="flex flex-col w-96 rounded-md border border-grey shadow-sm h-auto p-4">
      <div className="border-b">
        <h2 className="text-lg relative w-fit">Informasjon</h2>
      </div>
      <div className="space-y-4 pt-2">
        <p>
          Innsendt:
          <span className="font-semibold pl-1">
            {new Date(supportCase.created_at).toLocaleString("en-GB", {
              day: "2-digit",
              month: "2-digit",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            })}
          </span>
        </p>
        <p>
          Navn:
          <span className="font-semibold pl-1">
            {student.firstname} {student.surname}
          </span>
        </p>
        <p>
          Brukernavn:
          <span className="font-semibold pl-1">{student.email}</span>
        </p>
        <p>
          Studieretning:
          <span className="font-semibold pl-1">{student.study}</span>
        </p>
        <p>
          Fordypning:
          <span className="font-semibold pl-1">{student.subprogram}</span>
        </p>
        <p>
          Årstrinn:
          <span className="font-semibold pl-1">{student.year}. klasse</span>
        </p>
        <p>
          Har valgt linje?
          {student.study ? (
            <span className="font-semibold pl-1">
              <CheckIcon className="text-green-500" fontSize="small" /> Ja
            </span>
          ) : (
            <span className="font-semibold pl-1">
              <CloseIcon className="text-red-500" fontSize="small" /> Nei
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
