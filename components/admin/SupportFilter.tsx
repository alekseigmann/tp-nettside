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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import UnfoldMoreIcon from "@mui/icons-material/UnfoldMore";
import { Button } from "../ui/button";

type DropdownProps = {
  showAll: () => void;
  showUnsolved: () => void;
  showSolved: () => void;
  deleteSolved: () => void;
};

export default function SupportFilter({
  showAll,
  showUnsolved,
  showSolved,
  deleteSolved,
}: DropdownProps) {
  return (
    <div className="flex justify-between items-center w-full pb-4">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="default" className="pr-2">
            Filtrer saker
            <UnfoldMoreIcon fontSize="small" />
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="start">
          <DropdownMenuItem onClick={showAll}>Alle</DropdownMenuItem>
          <DropdownMenuItem onClick={showUnsolved}>Uløst</DropdownMenuItem>
          <DropdownMenuItem onClick={showSolved}>Fullført</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="destructive" className="ml-auto">
            Slett alle fullførte saker
          </Button>
        </AlertDialogTrigger>

        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Er du absolutt sikker?</AlertDialogTitle>
            <AlertDialogDescription>
              Dette vil permanent slette alle fullførte saker. Denne handlingen
              kan ikke angres.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Avbryt</AlertDialogCancel>
            <AlertDialogAction onClick={deleteSolved}>
              Ja, slett
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
