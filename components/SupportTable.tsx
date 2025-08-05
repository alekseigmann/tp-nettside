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
import { format } from "date-fns";
import Link from "next/link";
import { useRouter } from "next/navigation";

type SupportTableProps = {
  cases: any[];
};
export default function SupportTable({ cases }: SupportTableProps) {
  const router = useRouter();

  const deleteallcases = trpc.supportcase.deleteAll.useMutation({
    onSuccess: () => {
      toast.success("Alle saker slettet");
      router.refresh();
    },
    onError: (error) => {
      toast.error(`Kunne ikke slette saker: ${error.message}`);
    },
  });

  const handleDeleteAll = async () => {
    if (
      confirm(
        "Er du sikker på at du vil slette alle saker? Dette kan ikke angres."
      )
    ) {
      try {
        await deleteallcases.mutateAsync();
      } catch (error) {
        console.error("Error deleting all cases:", error);
        toast.error("Noe gikk galt ved sletting av saker.");
      }
    }
  };

  const handleRowClick = (id: number) => {
    router.push(`/admin/support/${id}`);
  };

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="flex flex-row w-full justify-end mb-6">
        <Button className="bg-red-500" onClick={handleDeleteAll}>
          Slett alle
        </Button>
      </div>
      <Table className="w-full border border-gray-300 shadow-md">
        <TableHeader className="border border-tpBlue">
          <TableRow className="border border-tpBlue" noHover={true}>
            <TableHead>Type</TableHead>
            <TableHead>Tidspunkt</TableHead>
            <TableHead>Innsender</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Siste respons</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="border border-tpBlue">
          {[...cases]
            .sort((a, b) => Number(a.resolved) - Number(b.resolved))
            .map((supportCase) => (
              <TableRow
                onClick={() => handleRowClick(supportCase.id)}
                className="cursor-pointer hover:bg-slate-200 border border-tpBlue rounded-lg"
                key={supportCase.id}
              >
                <TableCell>{supportCase.type}</TableCell>
                <TableCell>
                  {format(
                    new Date(supportCase.created_at),
                    "yyyy-MM-dd HH:mm:ss"
                  )}
                </TableCell>
                <TableCell>{supportCase.Student?.firstname}</TableCell>
                <TableCell>
                  {supportCase.resolved ? (
                    <CheckIcon className="text-green-500" />
                  ) : (
                    <CloseIcon className="text-red-500" />
                  )}
                </TableCell>
                <TableCell>
                  {supportCase.last_response
                    ? format(
                        new Date(supportCase.last_response),
                        "yyyy-MM-dd HH:mm:ss"
                      )
                    : "Ingen respons"}
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </div>
  );
}
