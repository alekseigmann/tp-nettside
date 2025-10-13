"use client";

import { Button } from "@/components/ui/button";
import { Trash2Icon } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useRouter } from "next/navigation";
import { trpc } from "@/server/api/trpc/client";
import { toast } from "sonner";

interface DeleteJobButtonProps {
  jobId: string;
}

export default function DeleteJobButton({ jobId }: DeleteJobButtonProps) {
  const router = useRouter();
  const deleteJobMutation = trpc.jobs.deleteJob.useMutation({
    onSuccess: () => {
      toast.success("Stillingsannonsen ble slettet");
      router.push("/jobads");
    },
    onError: (error) => {
      if (error.data?.code === "UNAUTHORIZED") {
        toast.error("Du har ikke tilgang til å slette stillingsannonser");
        return;
      }
      toast.error("Kunne ikke slette stillingsannonsen. Prøv igjen senere.");
      console.error("Error deleting job:", error);
    },
  });

  const handleDelete = async () => {
    try {
      await deleteJobMutation.mutateAsync(Number.parseInt(jobId));
    } catch (error) {
      // Error is already handled in onError callback
      console.error("Error in handleDelete:", error);
    }
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="destructive" className="flex items-center gap-2">
          <Trash2Icon className="w-4 h-4" />
          Slett
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Er du sikker?</AlertDialogTitle>
          <AlertDialogDescription>
            Dette vil permanent slette stillingsannonsen. Denne handlingen kan
            ikke angres.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Avbryt</AlertDialogCancel>
          <AlertDialogAction onClick={handleDelete}>
            Slett stillingsannonse
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
