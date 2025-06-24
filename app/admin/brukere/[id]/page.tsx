"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { trpc } from "@/server/api/trpc/client";

// UI Components
import { Button } from "@/components/ui/button";
import { ArrowLeft, Badge, Plus, User } from "lucide-react";

// Components
import PenaltyList from "@/components/penalties/PenaltyList";
import PenaltyRules from "@/components/penalties/PenaltyRules";
import AddPenaltyDialog from "@/components/penalties/AddPenaltyDialog";
import EditPenaltyDialog from "@/components/penalties/EditPenaltyDialog";
import DeletePenaltyDialog from "@/components/penalties/DeletePenaltyDialog";
import type { Event, Penalty } from "@/schemas";

export interface StudentUser {
  id: string;
  firstname: string | null;
  surname: string | null;
  email: string | null;
  year: number | null;
  profile_image_url?: string | null;
}

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.id as string;

  const [isAddPenaltyDialogOpen, setIsAddPenaltyDialogOpen] = useState(false);
  const [isEditPenaltyDialogOpen, setIsEditPenaltyDialogOpen] = useState(false);
  const [isDeletePenaltyDialogOpen, setIsDeletePenaltyDialogOpen] =
    useState(false);
  const [selectedPenalty, setSelectedPenalty] = useState<Penalty | null>(null);
  const [newPenalty, setNewPenalty] = useState({
    reason: "",
    source_event: "",
    weight: "1",
  });

  // tRPC queries and mutations - we trust middleware handles auth
  const { data: userDetails } = trpc.students.getProfile.useQuery({ userId });
  const { data: events } = trpc.penalties.getEvents.useQuery();
  const { data: penalties, refetch: refetchPenalties } =
    trpc.penalties.getUserPenalties.useQuery(userId);

  const addPenaltyMutation = trpc.penalties.addPenalty.useMutation({
    onSuccess: () => {
      refetchPenalties();
      setIsAddPenaltyDialogOpen(false);
      setNewPenalty({
        reason: "",
        source_event: "",
        weight: "1",
      });
      toast.success("Prikk lagt til");
    },
    onError: (error) => {
      console.error("Error adding penalty:", error);
      toast.error(`Kunne ikke legge til prikk: ${error.message}`);
    },
  });

  const updatePenaltyMutation = trpc.penalties.updatePenalty.useMutation({
    onSuccess: () => {
      refetchPenalties();
      setIsEditPenaltyDialogOpen(false);
      setSelectedPenalty(null);
      toast.success("Prikk oppdatert");
    },
    onError: (error) => {
      console.error("Error updating penalty:", error);
      toast.error(`Kunne ikke oppdatere prikk: ${error.message}`);
    },
  });

  const deletePenaltyMutation = trpc.penalties.deletePenalty.useMutation({
    onSuccess: () => {
      refetchPenalties();
      setIsDeletePenaltyDialogOpen(false);
      setSelectedPenalty(null);
      toast.success("Prikk slettet");
    },
    onError: (error) => {
      console.error("Error deleting penalty:", error);
      toast.error(`Kunne ikke slette prikk: ${error.message}`);
    },
  });

  const handleAddPenalty = async () => {
    if (!newPenalty.source_event) {
      toast.error("Velg et arrangement");
      return;
    }

    addPenaltyMutation.mutate({
      user: userId,
      source_event: Number.parseInt(newPenalty.source_event),
      reason: newPenalty.reason || "Ikke møtt opp",
      weight: Number.parseInt(newPenalty.weight) || 1,
    });
  };

  const handleEditPenalty = async () => {
    if (!selectedPenalty) return;

    updatePenaltyMutation.mutate({
      user: userId,
      source_event: selectedPenalty.source_event,
      reason: selectedPenalty.reason,
      weight: Number.parseInt(String(selectedPenalty.weight)) || 1,
    });
  };

  const handleDeletePenalty = async () => {
    if (!selectedPenalty) return;

    deletePenaltyMutation.mutate({
      user: userId,
      source_event: selectedPenalty.source_event,
    });
  };

  // Show loading UI if userDetails is still undefined
  if (!userDetails) {
    return null; // This will let the loading.tsx handle the loading state
  }

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Back button */}
      <Button
        variant="ghost"
        className="mb-6"
        onClick={() => router.push("/admin/brukere")}
      >
        <ArrowLeft className="mr-2 h-4 w-4" /> Tilbake til brukere
      </Button>

      {/* User header with basic info */}
      <UserHeader
        userDetails={userDetails}
        onAddPenalty={() => setIsAddPenaltyDialogOpen(true)}
      />

      {/* Penalties list */}
      <PenaltyList
        penalties={penalties || []}
        onEditPenalty={(penalty: Penalty) => {
          setSelectedPenalty(penalty);
          setIsEditPenaltyDialogOpen(true);
        }}
        onDeletePenalty={(penalty: Penalty) => {
          setSelectedPenalty(penalty);
          setIsDeletePenaltyDialogOpen(true);
        }}
      />

      {/* Penalty rules */}
      <PenaltyRules />

      {/* Add Penalty Dialog */}
      <AddPenaltyDialog
        isOpen={isAddPenaltyDialogOpen}
        onOpenChange={setIsAddPenaltyDialogOpen}
        events={(events || []) as Event[]}
        newPenalty={newPenalty}
        setNewPenalty={setNewPenalty}
        onAdd={handleAddPenalty}
      />

      {/* Edit Penalty Dialog */}
      <EditPenaltyDialog
        isOpen={isEditPenaltyDialogOpen}
        onOpenChange={setIsEditPenaltyDialogOpen}
        selectedPenalty={selectedPenalty}
        setSelectedPenalty={setSelectedPenalty}
        onEdit={handleEditPenalty}
      />

      {/* Delete Penalty Dialog */}
      <DeletePenaltyDialog
        isOpen={isDeletePenaltyDialogOpen}
        onOpenChange={setIsDeletePenaltyDialogOpen}
        onDelete={handleDeletePenalty}
      />
    </div>
  );
}

interface UserHeaderProps {
  userDetails: StudentUser;
  onAddPenalty: () => void;
}

function UserHeader({ userDetails, onAddPenalty }: UserHeaderProps) {
  // Safely access properties with null checks
  const fullName = userDetails
    ? `${userDetails.firstname || ""} ${userDetails.surname || ""}`.trim()
    : "Ukjent bruker";

  const email = userDetails?.email || "Ingen e-post registrert";
  const year = userDetails?.year || "Ukjent";

  return (
    <div className="flex flex-col md:flex-row gap-6 mb-8">
      <div className="flex-1">
        <h1 className="text-3xl font-bold mb-2">{fullName}</h1>
        <p className="text-muted-foreground mb-4">{email}</p>

        <div className="flex flex-wrap gap-4 mb-4">
          <div className="flex items-center gap-2">
            <Badge className="px-2 py-1">
              <User className="h-3 w-3 mr-1" />
              Årstrinn {year}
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
