"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { trpc } from "@/server/api/trpc/client";

// UI Components
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

// Components
import UserHeader from "./components/UserHeader";
import PenaltyList from "./components/PenaltyList";
import PenaltyRules from "./components/PenaltyRules";
import AddPenaltyDialog from "./components/AddPenaltyDialog";
import EditPenaltyDialog from "./components/EditPenaltyDialog";
import DeletePenaltyDialog from "./components/DeletePenaltyDialog";

export interface StudentUser {
  id: string;
  firstname: string | null;
  surname: string | null;
  email: string | null;
  year: number | null;
  profile_image_url?: string | null;
}

export interface Event {
  id: number;
  title: string | null;
  start_time: string | null;
}

export interface Penalty {
  user: string;
  source_event: number;
  reason: string | null;
  weight: number | null;
  Event?: Event;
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
  const { data: userDetails, isLoading: isLoadingUser } =
    trpc.students.getProfile.useQuery({ userId });
  const { data: events, isLoading: isLoadingEvents } =
    trpc.penalties.getEvents.useQuery();
  const {
    data: penalties,
    isLoading: isLoadingPenalties,
    refetch: refetchPenalties,
  } = trpc.penalties.getUserPenalties.useQuery(userId);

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
      source_event: parseInt(newPenalty.source_event),
      reason: newPenalty.reason || "Ikke møtt opp",
      weight: parseInt(newPenalty.weight) || 1,
    });
  };

  const handleEditPenalty = async () => {
    if (!selectedPenalty) return;

    updatePenaltyMutation.mutate({
      user: userId,
      source_event: selectedPenalty.source_event,
      reason: selectedPenalty.reason,
      weight: parseInt(String(selectedPenalty.weight)) || 1,
    });
  };

  const handleDeletePenalty = async () => {
    if (!selectedPenalty) return;

    deletePenaltyMutation.mutate({
      user: userId,
      source_event: selectedPenalty.source_event,
    });
  };

  // Show loading state if any data is still loading
  if (isLoadingUser || isLoadingEvents || isLoadingPenalties) {
    return (
      <div className="container mx-auto py-10 mt-20">
        <div className="flex items-center justify-center h-[50vh]">
          <p className="text-muted-foreground">Laster...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Back button */}
      <Button
        variant="ghost"
        className="mb-6"
        onClick={() => router.push("/admin/users")}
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
        events={events || []}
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
