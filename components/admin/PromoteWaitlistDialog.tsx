"use client";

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
import { trpc } from "@/server/api/trpc/client";
import { useState } from "react";
import { toast } from "sonner";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

interface PromoteWaitlistDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  registrationId: number;
  eventId: number;
  onSuccess?: () => void;
}

export function PromoteWaitlistDialog({
  open,
  onOpenChange,
  registrationId,
  eventId,
  onSuccess,
}: PromoteWaitlistDialogProps) {
  const [selectedPool, setSelectedPool] = useState<string>("");

  // Get pools for this event
  const { data: pools } = trpc.pools.getByEvent.useQuery(eventId);

  // Get registrations to check capacity
  const { data: registrations } =
    trpc.registrations.getByEvent.useQuery(eventId);

  // Promote mutation
  const promoteMutation = trpc.registrations.promoteFromWaitlist.useMutation({
    onSuccess: () => {
      toast.success("Deltaker er nå flyttet fra venteliste");
      onOpenChange(false);
      if (onSuccess) {
        onSuccess();
      }
    },
    onError: (error) => {
      toast.error(`Feil ved flytting: ${error.message}`);
    },
  });

  // Calculate available pools with capacity
  const availablePools = pools?.filter((pool) => {
    if (!pool.capacity) return true; // No capacity limit
    const registeredCount =
      registrations?.filter(
        (r) => r.pool === pool.id && r.status === "registered"
      ).length || 0;
    return registeredCount < pool.capacity;
  });

  const handlePromote = () => {
    if (!selectedPool) {
      toast.error("Velg en pool å flytte til");
      return;
    }

    promoteMutation.mutate({
      registrationId,
      targetPoolId: selectedPool,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Flytt fra venteliste</DialogTitle>
          <DialogDescription>
            Velg hvilken pool deltakeren skal flyttes til. Dette vil flytte
            deltakeren fra venteliste til registrert status.
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          <Select value={selectedPool} onValueChange={setSelectedPool}>
            <SelectTrigger>
              <SelectValue placeholder="Velg pool" />
            </SelectTrigger>
            <SelectContent>
              {availablePools?.map((pool) => (
                <SelectItem key={pool.id} value={pool.id}>
                  {pool.Group?.name || "Alle"} (
                  {pool.capacity
                    ? `${
                        pool.capacity -
                        (registrations?.filter(
                          (r) => r.pool === pool.id && r.status === "registered"
                        ).length || 0)
                      } plasser igjen`
                    : "Ingen kapasitetsbegrensning"}
                  )
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={promoteMutation.isPending}
          >
            Avbryt
          </Button>
          <Button
            onClick={handlePromote}
            disabled={!selectedPool || promoteMutation.isPending}
          >
            {promoteMutation.isPending ? (
              <LoadingSpinner className="mr-2" size={20} />
            ) : null}
            Flytt deltaker
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
