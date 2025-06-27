"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import type { SupportCase } from "@/app/global";
import { Button } from "./ui/button";
import { trpc } from "@/server/api/trpc/client";
import { toast } from "sonner";
import { format } from 'date-fns';

type SupportTableProps = {
  cases: SupportCase[];
};
export default function SupportTable({ cases }: SupportTableProps) {

  const deleteallcases = 
    trpc.supportcase.deleteAll.useMutation({
      onSuccess: () => {
        toast.success("Alle saker slettet");
        //Oppdatere siden
      },
      onError: (error) => {
        toast.error(`Kunne ikke slette saker: ${error.message}`);
      },
    });

    const handleDeleteAll = async () => {
    if (confirm("Er du sikker på at du vil slette alle saker? Dette kan ikke angres.")) {
      try {
          await deleteallcases.mutateAsync();
        } catch (error) {
          console.error("Error deleting all cases:", error);
          toast.error("Noe gikk galt ved sletting av saker.");
        }
    }
      
    };


  return (
    <div className="container mx-auto py-10 px-4">
      <div className="flex flex-row w-full justify-end mb-6">
        <Button className="bg-red-500" onClick={handleDeleteAll}>Slett alle</Button> 
      </div>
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
              <TableCell>
                {format(new Date(supportCase.created_at), 'yyyy-MM-dd HH:mm:ss')}
              </TableCell>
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
                  ? (format(new Date(supportCase.last_response), 'yyyy-MM-dd HH:mm:ss'))
                  : "Ingen respons"}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
