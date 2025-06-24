import { format } from "date-fns";
import { nb } from "date-fns/locale";
import type { Penalty } from "@/schemas";
import { AlertTriangle, Trash2 } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface PenaltyListProps {
  penalties: Penalty[];
  onEditPenalty: (penalty: Penalty) => void;
  onDeletePenalty: (penalty: Penalty) => void;
}

export default function PenaltyList({
  penalties,
  onEditPenalty,
  onDeletePenalty,
}: PenaltyListProps) {
  // Calculate total penalties
  const totalPenalties = penalties.reduce(
    (sum, penalty) => sum + (penalty.weight || 1),
    0
  );

  // Check if user is suspended (10 or more penalties)
  const isSuspended = totalPenalties >= 10;

  return (
    <Card className="mb-8">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Prikker</CardTitle>
            <CardDescription>Oversikt over brukerens prikker</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-sm font-medium">
              Totalt: <span className="text-lg">{totalPenalties}</span>
            </div>
            {isSuspended && (
              <Badge variant="destructive" className="ml-2">
                <AlertTriangle className="h-3 w-3 mr-1" /> Utestengt
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {penalties.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            Ingen prikker registrert
          </div>
        ) : (
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Arrangement</TableHead>
                  <TableHead>Dato</TableHead>
                  <TableHead>Årsak</TableHead>
                  <TableHead className="text-center">Vekt</TableHead>
                  <TableHead className="w-[100px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {penalties.map((penalty) => (
                  <TableRow key={`${penalty.user}-${penalty.source_event}`}>
                    <TableCell className="font-medium">
                      {penalty.Event?.title || "Ukjent arrangement"}
                    </TableCell>
                    <TableCell>
                      {penalty.Event?.start_time
                        ? format(
                            new Date(penalty.Event.start_time),
                            "d. MMMM yyyy",
                            { locale: nb }
                          )
                        : "Ukjent dato"}
                    </TableCell>
                    <TableCell>{penalty.reason || "Ikke oppgitt"}</TableCell>
                    <TableCell className="text-center">
                      {penalty.weight || 1}
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onEditPenalty(penalty)}
                        >
                          Rediger
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700"
                          onClick={() => onDeletePenalty(penalty)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-between border-t p-4">
        <div className="text-sm text-muted-foreground">
          {isSuspended ? (
            <div className="flex items-center text-red-600">
              <AlertTriangle className="h-4 w-4 mr-2" />
              Brukeren er utestengt fra arrangementer i fire måneder
            </div>
          ) : (
            <div>
              {totalPenalties > 0
                ? `${10 - totalPenalties} prikker igjen før utestengelse`
                : "Ingen prikker"}
            </div>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
