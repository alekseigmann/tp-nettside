"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { trpc } from "@/server/api/trpc/client";
import { createClient } from "@/utils/supabase/client";
import { format } from "date-fns";
import { nb } from "date-fns/locale";
import { toast } from "sonner";

// UI Components
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Plus,
  AlertTriangle,
  Trash2,
  Calendar,
  User,
} from "lucide-react";

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params.id as string;
  const supabase = createClient();

  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isAddPenaltyDialogOpen, setIsAddPenaltyDialogOpen] = useState(false);
  const [isEditPenaltyDialogOpen, setIsEditPenaltyDialogOpen] = useState(false);
  const [isDeletePenaltyDialogOpen, setIsDeletePenaltyDialogOpen] =
    useState(false);
  const [selectedPenalty, setSelectedPenalty] = useState<any>(null);
  const [newPenalty, setNewPenalty] = useState({
    reason: "",
    source_event: "",
    weight: "1",
  });
  const [events, setEvents] = useState<any[]>([]);
  const [penalties, setPenalties] = useState<any[]>([]);
  const [userDetails, setUserDetails] = useState<any>(null);

  // Check if user is admin
  useEffect(() => {
    const checkAdmin = async () => {
      try {
        const { data: session } = await supabase.auth.getSession();
        if (!session?.session?.user) {
          router.push("/");
          return;
        }

        const { data: userRoles } = await supabase
          .from("user_roles")
          .select("role")
          .eq("id", session.session.user.id)
          .eq("role", "admin");

        if (!userRoles || userRoles.length === 0) {
          router.push("/");
          return;
        }

        setIsAuthorized(true);
      } catch (error) {
        console.error("Error checking admin status:", error);
        router.push("/");
      }
    };

    checkAdmin();
  }, [router, supabase]);

  // Fetch user details
  useEffect(() => {
    if (!isAuthorized || !userId) return;

    const fetchUserDetails = async () => {
      try {
        const { data: student, error } = await supabase
          .from("Student")
          .select("*")
          .eq("id", userId)
          .single();

        if (error) {
          throw error;
        }

        setUserDetails(student);
      } catch (error) {
        console.error("Error fetching user details:", error);
        toast.error("Kunne ikke hente brukerdetaljer");
      }
    };

    fetchUserDetails();
  }, [isAuthorized, userId, supabase]);

  // Fetch events for dropdown
  useEffect(() => {
    if (!isAuthorized) return;

    const fetchEvents = async () => {
      try {
        const { data, error } = await supabase
          .from("Event")
          .select("id, title, start_time")
          .order("start_time", { ascending: false });

        if (error) {
          throw error;
        }

        setEvents(data || []);
      } catch (error) {
        console.error("Error fetching events:", error);
      }
    };

    fetchEvents();
  }, [isAuthorized, supabase]);

  // Fetch user penalties
  useEffect(() => {
    if (!isAuthorized || !userId) return;

    const fetchPenalties = async () => {
      try {
        const { data, error } = await supabase
          .from("Penalty")
          .select(
            `
            *,
            Event:source_event (
              id,
              title,
              start_time
            )
          `
          )
          .eq("user", userId)
          .order("source_event", { ascending: false });

        if (error) {
          throw error;
        }

        setPenalties(data || []);
      } catch (error) {
        console.error("Error fetching penalties:", error);
        toast.error("Kunne ikke hente prikker");
      }
    };

    fetchPenalties();
  }, [isAuthorized, userId, supabase]);

  const handleAddPenalty = async () => {
    try {
      if (!newPenalty.source_event) {
        toast.error("Velg et arrangement");
        return;
      }

      const { data, error } = await supabase
        .from("Penalty")
        .insert({
          reason: newPenalty.reason || "Ikke møtt opp",
          source_event: parseInt(newPenalty.source_event),
          user: userId,
          weight: parseInt(newPenalty.weight) || 1,
        })
        .select();

      if (error) {
        throw error;
      }

      // Refresh penalties
      const { data: updatedPenalties, error: fetchError } = await supabase
        .from("Penalty")
        .select(
          `
          *,
          Event:source_event (
            id,
            title,
            start_time
          )
        `
        )
        .eq("user", userId)
        .order("source_event", { ascending: false });

      if (fetchError) {
        throw fetchError;
      }

      setPenalties(updatedPenalties || []);
      setIsAddPenaltyDialogOpen(false);
      setNewPenalty({
        reason: "",
        source_event: "",
        weight: "1",
      });
      toast.success("Prikk lagt til");
    } catch (error: any) {
      console.error("Error adding penalty:", error);
      toast.error(`Kunne ikke legge til prikk: ${error.message}`);
    }
  };

  const handleEditPenalty = async () => {
    try {
      if (!selectedPenalty) return;

      const { error } = await supabase
        .from("Penalty")
        .update({
          reason: selectedPenalty.reason,
          weight: parseInt(selectedPenalty.weight) || 1,
        })
        .eq("user", userId)
        .eq("source_event", selectedPenalty.source_event);

      if (error) {
        throw error;
      }

      // Refresh penalties
      const { data: updatedPenalties, error: fetchError } = await supabase
        .from("Penalty")
        .select(
          `
          *,
          Event:source_event (
            id,
            title,
            start_time
          )
        `
        )
        .eq("user", userId)
        .order("source_event", { ascending: false });

      if (fetchError) {
        throw fetchError;
      }

      setPenalties(updatedPenalties || []);
      setIsEditPenaltyDialogOpen(false);
      setSelectedPenalty(null);
      toast.success("Prikk oppdatert");
    } catch (error: any) {
      console.error("Error updating penalty:", error);
      toast.error(`Kunne ikke oppdatere prikk: ${error.message}`);
    }
  };

  const handleDeletePenalty = async () => {
    try {
      if (!selectedPenalty) return;

      const { error } = await supabase
        .from("Penalty")
        .delete()
        .eq("user", userId)
        .eq("source_event", selectedPenalty.source_event);

      if (error) {
        throw error;
      }

      // Refresh penalties
      const { data: updatedPenalties, error: fetchError } = await supabase
        .from("Penalty")
        .select(
          `
          *,
          Event:source_event (
            id,
            title,
            start_time
          )
        `
        )
        .eq("user", userId)
        .order("source_event", { ascending: false });

      if (fetchError) {
        throw fetchError;
      }

      setPenalties(updatedPenalties || []);
      setIsDeletePenaltyDialogOpen(false);
      setSelectedPenalty(null);
      toast.success("Prikk slettet");
    } catch (error: any) {
      console.error("Error deleting penalty:", error);
      toast.error(`Kunne ikke slette prikk: ${error.message}`);
    }
  };

  // Calculate total penalties
  const totalPenalties = penalties.reduce(
    (sum, penalty) => sum + (penalty.weight || 1),
    0
  );

  // Check if user is suspended (10 or more penalties)
  const isSuspended = totalPenalties >= 10;

  if (!isAuthorized || !userDetails) {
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

      {/* User info header */}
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
          <Button
            onClick={() => setIsAddPenaltyDialogOpen(true)}
            className="bg-tpBlue hover:bg-tpBlue/90"
          >
            <Plus className="mr-2 h-4 w-4" /> Legg til prikk
          </Button>
        </div>
      </div>

      {/* Penalties section */}
      <Card>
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
                            onClick={() => {
                              setSelectedPenalty(penalty);
                              setIsEditPenaltyDialogOpen(true);
                            }}
                          >
                            Rediger
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-red-600 hover:text-red-700"
                            onClick={() => {
                              setSelectedPenalty(penalty);
                              setIsDeletePenaltyDialogOpen(true);
                            }}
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

      {/* Penalty rules section */}
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Retningslinjer for prikker</CardTitle>
          <CardDescription>Informasjon om prikkesystemet</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h3 className="font-medium mb-2">Du får prikk dersom:</h3>
              <ul className="list-disc pl-6 space-y-1">
                <li>
                  Du melder deg av arrangementet senere enn klokken 00.00 samme
                  dag som arrangementet og ingen fra venteliste fyller din
                  plass.
                </li>
                <li>Du ikke møter opp på arrangementet</li>
              </ul>
            </div>
            <div>
              <h3 className="font-medium mb-2">Konsekvenser:</h3>
              <p>
                Dersom du får 10 prikker medfører dette utestengelse fra våre
                arrangementer i fire måneder.
              </p>
            </div>
            <div>
              <h3 className="font-medium mb-2">Unntak:</h3>
              <p>
                Blir du syk på arrangementsdagen eller av annen gyldig grunn
                ikke kan møte opp, send mail til arrangementsansvarlig, du vil
                da ikke få prikk.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Add Penalty Dialog */}
      <Dialog
        open={isAddPenaltyDialogOpen}
        onOpenChange={setIsAddPenaltyDialogOpen}
      >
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
                    <SelectItem key={event.id} value={event.id.toString()}>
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
            <Button
              variant="outline"
              onClick={() => setIsAddPenaltyDialogOpen(false)}
            >
              Avbryt
            </Button>
            <Button onClick={handleAddPenalty}>Legg til</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Penalty Dialog */}
      <Dialog
        open={isEditPenaltyDialogOpen}
        onOpenChange={setIsEditPenaltyDialogOpen}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rediger prikk</DialogTitle>
            <DialogDescription>
              Endre detaljer for denne prikken
            </DialogDescription>
          </DialogHeader>
          {selectedPenalty && (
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
                  value={selectedPenalty.weight?.toString() || "1"}
                  onValueChange={(value) =>
                    setSelectedPenalty({
                      ...selectedPenalty,
                      weight: value,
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
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsEditPenaltyDialogOpen(false)}
            >
              Avbryt
            </Button>
            <Button onClick={handleEditPenalty}>Lagre endringer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Penalty Confirmation */}
      <AlertDialog
        open={isDeletePenaltyDialogOpen}
        onOpenChange={setIsDeletePenaltyDialogOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Slett prikk</AlertDialogTitle>
            <AlertDialogDescription>
              Er du sikker på at du vil slette denne prikken? Denne handlingen
              kan ikke angres.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Avbryt</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeletePenalty}
              className="bg-red-600 hover:bg-red-700"
            >
              Slett
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
