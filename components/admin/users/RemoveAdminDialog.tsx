import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface RemoveAdminDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  studentToRemove: any | null;
  onRemoveAdmin: () => Promise<void>;
  isLoading?: boolean;
}

export function RemoveAdminDialog({
  open,
  onOpenChange,
  studentToRemove,
  onRemoveAdmin,
  isLoading = false,
}: RemoveAdminDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Fjern administrator</AlertDialogTitle>
          <AlertDialogDescription>
            Er du sikker på at du vil fjerne administrator-rettigheter fra{" "}
            {studentToRemove
              ? `${studentToRemove.firstname} ${studentToRemove.surname}`
              : "denne brukeren"}
            ? Dette vil også fjerne alle interne roller.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isLoading}>Avbryt</AlertDialogCancel>
          <AlertDialogAction
            onClick={onRemoveAdmin}
            className="bg-red-600 hover:bg-red-700"
            disabled={isLoading}
          >
            {isLoading ? "Fjerner..." : "Fjern"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
