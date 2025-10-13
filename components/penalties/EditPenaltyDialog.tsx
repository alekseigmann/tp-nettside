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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Penalty } from "@/schemas";

interface EditPenaltyDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  selectedPenalty: Penalty | null;
  setSelectedPenalty: (penalty: Penalty | null) => void;
  onEdit: () => void;
}

export default function EditPenaltyDialog({
  isOpen,
  onOpenChange,
  selectedPenalty,
  setSelectedPenalty,
  onEdit,
}: EditPenaltyDialogProps) {
  if (!selectedPenalty) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rediger prikk</DialogTitle>
          <DialogDescription>
            Endre detaljer for denne prikken
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="edit-event">Arrangement</Label>
            <Input
              id="edit-event"
              value={selectedPenalty.Event?.title || "Ukjent arrangement"}
              disabled
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-reason">Årsak</Label>
            <Textarea
              id="edit-reason"
              placeholder="F.eks. 'Ikke møtt opp' eller 'Sen avmelding'"
              value={selectedPenalty.reason || ""}
              onChange={(e) =>
                setSelectedPenalty({
                  ...selectedPenalty,
                  reason: e.target.value,
                })
              }
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-weight">Vekt</Label>
            <Select
              value={String(selectedPenalty.weight) || "1"}
              onValueChange={(value) =>
                setSelectedPenalty({
                  ...selectedPenalty,
                  weight: Number.parseInt(value),
                })
              }
            >
              <SelectTrigger id="edit-weight">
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
          <Button onClick={onEdit}>Lagre endringer</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
