import { format } from "date-fns";
import { nb } from "date-fns/locale";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Event } from "@/schemas";

interface AddPenaltyDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  events: Event[];
  newPenalty: {
    reason: string;
    source_event: string;
    weight: string;
  };
  setNewPenalty: (penalty: {
    reason: string;
    source_event: string;
    weight: string;
  }) => void;
  onAdd: () => void;
}

export default function AddPenaltyDialog({
  isOpen,
  onOpenChange,
  events,
  newPenalty,
  setNewPenalty,
  onAdd,
}: AddPenaltyDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Legg til prikk</DialogTitle>
          <DialogDescription>
            Legg til en prikk for denne brukeren
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="event">Arrangement</Label>
            <Select
              value={newPenalty.source_event}
              onValueChange={(value) =>
                setNewPenalty({ ...newPenalty, source_event: value })
              }
            >
              <SelectTrigger id="event">
                <SelectValue placeholder="Velg arrangement" />
              </SelectTrigger>
              <SelectContent>
                {events.map((event) => (
                  <SelectItem
                    key={event.id?.toString()}
                    value={event.id?.toString() || ""}
                  >
                    {event.title} (
                    {event.start_time
                      ? format(new Date(event.start_time), "dd.MM.yyyy", {
                          locale: nb,
                        })
                      : "Ukjent dato"}
                    )
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reason">Årsak</Label>
            <Textarea
              id="reason"
              placeholder="F.eks. 'Ikke møtt opp' eller 'Sen avmelding'"
              value={newPenalty.reason}
              onChange={(e) =>
                setNewPenalty({ ...newPenalty, reason: e.target.value })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="weight">Vekt</Label>
            <Select
              value={newPenalty.weight}
              onValueChange={(value) =>
                setNewPenalty({ ...newPenalty, weight: value })
              }
            >
              <SelectTrigger id="weight">
                <SelectValue placeholder="Velg vekt" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 (Standard)</SelectItem>
                <SelectItem value="2">2</SelectItem>
                <SelectItem value="3">3</SelectItem>
                <SelectItem value="4">4</SelectItem>
                <SelectItem value="5">5</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Avbryt
          </Button>
          <Button onClick={onAdd}>Legg til</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
