import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';

type SupportCase = {
      id: string;
      type: string; 
      created_at: string; 
      student: string; 
      status: boolean;
      last_response: string | null;
}

type SupportTableProps = {
      cases: SupportCase[]; 
}
export default function SupportTable({ cases }: SupportTableProps) {
      return (
            <Table className="w-full border border-gray-300 shadow-md">
                  <TableHeader>
                        <TableRow noHover={true}>
                              <TableHead>Type</TableHead>
                              <TableHead>Tidspunkt</TableHead>
                              <TableHead>Innsender</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Siste respons</TableHead>
                        </TableRow>
                  </TableHeader>
                  <TableBody>
                        {cases.map((supportCase) => (
                              <TableRow className="cursor-pointer" key={supportCase.id}>
                                    <TableCell>{supportCase.type}</TableCell>
                                    <TableCell>{new Date(supportCase.created_at).toLocaleString()}</TableCell>
                                    <TableCell>{supportCase.student}</TableCell>
                                    <TableCell>
                                          {supportCase.status ? (
                                                <CheckIcon className="text-green-500" />
                                          ) : (
                                                <CloseIcon className="text-red-500" />
                                          )}
                                    </TableCell>
                                    <TableCell>
                                          {supportCase.last_response
                                                ? new Date(supportCase.last_response).toLocaleString()
                                                : 'Ingen respons'}
                                    </TableCell>
                              </TableRow>
                        ))}
                  </TableBody>
            </Table>
      )
}