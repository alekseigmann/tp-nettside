import { SupportCase } from "@/app/global";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { useRouter } from "next/navigation";


type SupportTableProps = {
      filteredCases: SupportCase[];
}

export default function SupportTable({ filteredCases }: SupportTableProps) {
      const router = useRouter()
      const sortedCases = [...filteredCases]
      .sort((a, b) => {
      // Unsolved cases (false) should come first
      if (a.status === b.status) {
            // If status is the same, sort by created_at (newest first)
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
      return a.status ? 1 : -1; // Move solved (true) cases to the bottom
      });

  return (
        <Table className="border border-gray-300 shadow-md">
              <TableHeader>
                    <TableRow noHover={true}>
                          <TableHead>Type</TableHead>
                          <TableHead>Tidspunkt</TableHead>
                          <TableHead>Innsender</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Siste respons</TableHead>
                          <TableHead>Ansvarlig</TableHead>
                    </TableRow>
              </TableHeader>
              <TableBody>
                    {sortedCases.map((supportCase) => (
                          <TableRow className="cursor-pointer"
                              key={supportCase.id}
                              onClick={() => router.push(`/admin_dashboard/support/${supportCase.id}`)}
                          >
                              <TableCell>{supportCase.type}</TableCell>
                              <TableCell>
                                    {new Date(supportCase.created_at).toLocaleString('en-GB', {
                                          day: "2-digit",
                                          month: "2-digit",
                                          year: "numeric",
                                          hour: "2-digit",
                                          minute: "2-digit",
                                          hour12: false,
                                    })}
                              </TableCell>
                              <TableCell>
                                    {supportCase.student_data
                                          ? `${supportCase.student_data.firstname} ${supportCase.student_data.surname}`
                                          : "Unknown"
                                    }
                              </TableCell>
                              <TableCell>
                                    {supportCase.status ? (
                                          <>
                                                <CheckIcon className="text-green-500" fontSize="small" /> Fullført
                                          </>
                                    ) : (
                                          <>
                                                <CloseIcon className="text-red-500" fontSize="small"/> Uløst           
                                          </>
                                    )}
                              </TableCell>
                              <TableCell>
                                    {supportCase.last_response
                                          ? new Date(supportCase.last_response).toLocaleString('en-GB', {
                                                day: "2-digit",
                                                month: "2-digit",
                                                year: "numeric",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                                hour12: false,
                                          })
                                          : 'Ingen respons'}
                              </TableCell>
                              <TableCell>
                                    {supportCase.responsible_data
                                          ? `${supportCase.responsible_data.firstname} ${supportCase.responsible_data.surname.charAt(0)}`
                                          : "-"
                                    }
                              </TableCell>      
                        </TableRow>       
                              
                    ))}
              </TableBody>
        </Table>
  )
}