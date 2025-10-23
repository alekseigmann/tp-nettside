export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { format } from "date-fns";
import { nb } from "date-fns/locale";
import { isAdmin } from "@/utils/supabase/auth";
import { createTRPCContext } from "@/server/api/trpc/init";
import { createCaller } from "@/server/api/root";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { PenaltyWithRelations } from "@/server/api/routes/penalties";

const formatDate = (dateString?: string | null) => {
  if (!dateString) return "Dato ikke registrert";

  try {
    return format(new Date(dateString), "d. MMMM yyyy", { locale: nb });
  } catch {
    return "Dato ikke registrert";
  }
};

const getFullName = (student?: PenaltyWithRelations["Student"]) => {
  if (!student) return "Ukjent student";
  const firstname = student.firstname ?? "";
  const surname = student.surname ?? "";
  const name = `${firstname} ${surname}`.trim();
  return name.length ? name : "Ukjent student";
};

export default async function AdminPenaltiesPage() {
  const isUserAdmin = await isAdmin();
  if (!isUserAdmin) {
    redirect("/");
  }

  const context = await createTRPCContext({ headers: new Headers() });
  const caller = createCaller(context);

  const penalties = await caller.penalties.getAllPenalties();

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Prikkoversikt</h1>
        <p className="text-muted-foreground">
          Oversikt over alle registrerte prikker og hvilke arrangementer de er
          knyttet til.
        </p>
      </div>

      {penalties.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Ingen prikker funnet</CardTitle>
            <CardDescription>
              Vi fant ingen registrerte prikker i databasen.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Registrerte prikker</CardTitle>
            <CardDescription>
              Viser alle studenter som har fått prikker og detaljene for hver
              registrering.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <div className="w-full overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Student</TableHead>
                    <TableHead>E-post</TableHead>
                    <TableHead>Årstrinn</TableHead>
                    <TableHead>Arrangement</TableHead>
                    <TableHead>Dato</TableHead>
                    <TableHead>Årsak</TableHead>
                    <TableHead className="text-center">Vekt</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {penalties.map((penalty, index) => {
                    const student = penalty.Student;
                    const event = penalty.Event;
                    const weight = penalty.weight ?? 1;

                    return (
                      <TableRow
                        key={`${penalty.user}-${penalty.source_event}-${index}`}
                      >
                        <TableCell className="font-medium">
                          {getFullName(student)}
                        </TableCell>
                        <TableCell>{student?.email ?? "Ikke oppgitt"}</TableCell>
                        <TableCell>
                          {student?.year ? `${student.year}. trinn` : "Ukjent"}
                        </TableCell>
                        <TableCell>
                          {event?.title ?? "Ukjent arrangement"}
                        </TableCell>
                        <TableCell>{formatDate(event?.start_time)}</TableCell>
                        <TableCell>{penalty.reason ?? "Ingen årsak"}</TableCell>
                        <TableCell className="text-center">{weight}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
