import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, User } from "lucide-react";
import { StudentUser } from "../types";

interface UserHeaderProps {
  userDetails: StudentUser;
  onAddPenalty: () => void;
}

export default function UserHeader({
  userDetails,
  onAddPenalty,
}: UserHeaderProps) {
  return (
    <div className="flex flex-col md:flex-row gap-6 mb-8">
      <div className="flex-1">
        <h1 className="text-3xl font-bold mb-2">
          {`${userDetails.firstname || ""} ${userDetails.surname || ""}`.trim()}
        </h1>
        <p className="text-muted-foreground mb-4">{userDetails.email}</p>

        <div className="flex flex-wrap gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="px-2 py-1">
              <User className="h-3 w-3 mr-1" />
              Årstrinn {userDetails.year || "Ukjent"}
            </Badge>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Button onClick={onAddPenalty} className="bg-tpBlue hover:bg-tpBlue/90">
          <Plus className="mr-2 h-4 w-4" /> Legg til prikk
        </Button>
      </div>
    </div>
  );
}
