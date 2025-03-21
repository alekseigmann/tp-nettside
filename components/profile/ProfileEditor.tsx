"use client";

import { useState, useEffect, useCallback } from "react";
import { trpc } from "@/server/api/trpc/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import useMemberships from "@/hooks/useMemberships";
import ProfileImageUpload from "@/components/profile/ProfileImageUpload";
import useGroups from "@/hooks/useGroups";
import { cn } from "@/lib/utils";
import { TRPCClientErrorLike } from "@trpc/client";

interface Group {
  id: number;
  name: string;
  parent_group: number | null;
  contact_email?: string | null;
}

interface Membership {
  id: number;
  student: string;
  group: number;
  role: string;
  Group?: Group;
}

interface ProfileEditorProps {
  initialData: {
    userId: string;
    firstname: string;
    surname: string;
    email: string;
    year: number;
    profilePictureUrl: string;
  };
}

const isValidUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

export function ProfileEditor({ initialData }: ProfileEditorProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(initialData);
  const [selectedProgram, setSelectedProgram] = useState<number | null>(null);
  const [selectedSpecialization, setSelectedSpecialization] = useState<
    number | null
  >(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Membership data hooks
  const membershipsHook = useMemberships();
  const { data: programAndSpecialization } =
    membershipsHook.getStudentProgramAndSpecialization(initialData.userId);

  // Groups data hooks
  const { getStudyPrograms, getSpecializations } = useGroups();
  const { data: allStudyPrograms, isLoading: allProgramsLoading } =
    getStudyPrograms();
  const {
    data: availableSpecializations,
    isLoading: availableSpecializationsLoading,
  } = getSpecializations(selectedProgram || 0);

  // Initialize selected program and specialization from memberships
  useEffect(() => {
    if (programAndSpecialization?.program?.Group) {
      setSelectedProgram(programAndSpecialization.program.Group.id);
    }
  }, [programAndSpecialization]);

  useEffect(() => {
    if (programAndSpecialization?.specialization?.Group) {
      setSelectedSpecialization(
        programAndSpecialization.specialization.Group.id
      );
    }
  }, [programAndSpecialization]);

  // Memoized helper to extract membership name
  const getMembershipName = useCallback((membership: Membership | null) => {
    if (!membership) return "Ikke angitt";
    return membership.Group?.name || "Ikke angitt";
  }, []);

  // Mutation hooks
  const updateStudentMutation = trpc.students.updateProfile.useMutation({
    onSuccess: () => {
      toast.success("Profil oppdatert!");
      setIsEditing(false);
    },
    onError: (error: TRPCClientErrorLike<any>) => {
      toast.error(`Feil ved oppdatering: ${error.message}`);
    },
  });

  const assignStudyProgramMutation = membershipsHook.assignStudyProgram();

  // Input change handlers
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleYearChange = (value: string) => {
    setFormData((prev) => ({ ...prev, year: parseInt(value, 10) }));
  };

  const handleProgramChange = (value: string) => {
    const programId = parseInt(value, 10);
    setSelectedProgram(programId);
    // Reset specialization when program changes
    setSelectedSpecialization(null);
  };

  const handleSpecializationChange = (value: string) => {
    setSelectedSpecialization(parseInt(value, 10));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Update student profile
      await updateStudentMutation.mutateAsync({
        userId: formData.userId,
        firstname: formData.firstname,
        surname: formData.surname,
        email: formData.email,
        year: formData.year,
        profilePictureUrl: formData.profilePictureUrl,
      });

      // Update study program and specialization if a program is selected
      if (selectedProgram) {
        await assignStudyProgramMutation.mutateAsync({
          student: formData.userId,
          programId: selectedProgram,
          specializationId: selectedSpecialization || undefined,
        });
        toast.success("Studieprogram og spesialisering oppdatert!");
      }
      setIsEditing(false);
    } catch (error: any) {
      toast.error(`Feil ved oppdatering: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProfileImageSuccess = (url: string) => {
    setFormData((prev) => ({ ...prev, profilePictureUrl: url }));
    updateStudentMutation.mutate({
      userId: formData.userId,
      firstname: formData.firstname,
      surname: formData.surname,
      email: formData.email,
      year: formData.year,
      profilePictureUrl: url,
    });
  };

  return (
    <div className="space-y-6">
      {/* Profile header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Avatar className="h-20 w-20">
            {isValidUrl(formData.profilePictureUrl) ? (
              <AvatarImage src={formData.profilePictureUrl} />
            ) : (
              <AvatarFallback className="text-xl">
                {formData.firstname[0]}
                {formData.surname[0]}
              </AvatarFallback>
            )}
          </Avatar>
          <div>
            <h3 className="text-xl font-semibold">
              {formData.firstname} {formData.surname}
            </h3>
            <p className="text-sm text-muted-foreground">{formData.email}</p>
          </div>
        </div>
        <Button
          variant={isEditing ? "outline" : "default"}
          onClick={() => setIsEditing(!isEditing)}
          className={cn(
            isEditing
              ? "border-tpPink bg-tpPink text-white hover:bg-tpPink/90 hover:border-tpPink/90"
              : "border-tpBlue bg-tpBlue text-white hover:bg-white hover:text-tpBlue border-tpBlue"
          )}
        >
          {isEditing ? "Avbryt" : "Rediger"}
        </Button>
      </div>

      {isEditing ? (
        // Edit form
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstname">Fornavn</Label>
                <Input
                  id="firstname"
                  name="firstname"
                  value={formData.firstname}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="surname">Etternavn</Label>
                <Input
                  id="surname"
                  name="surname"
                  value={formData.surname}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">E-post</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="year">Årstrinn</Label>
              <Select
                value={formData.year.toString()}
                onValueChange={handleYearChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Velg årstrinn" />
                </SelectTrigger>
                <SelectContent>
                  {["1", "2", "3", "4", "5"].map((yr) => (
                    <SelectItem key={yr} value={yr}>
                      {yr}. år
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Profilbilde</Label>
              <ProfileImageUpload
                userId={formData.userId}
                currentImageUrl={formData.profilePictureUrl}
                onSuccess={handleProfileImageSuccess}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="programId">Studieprogram</Label>
              <Select
                value={selectedProgram?.toString() || ""}
                onValueChange={handleProgramChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Velg studieprogram" />
                </SelectTrigger>
                <SelectContent>
                  {allProgramsLoading ? (
                    <SelectItem value="loading" disabled>
                      Laster studieprogrammer...
                    </SelectItem>
                  ) : (
                    allStudyPrograms?.map((program: Group) => (
                      <SelectItem
                        key={program.id}
                        value={program.id.toString()}
                      >
                        {program.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {selectedProgram &&
              availableSpecializations &&
              availableSpecializations.length > 0 && (
                <div className="space-y-2">
                  <Label htmlFor="specializationId">Spesialisering</Label>
                  <Select
                    value={selectedSpecialization?.toString() || ""}
                    onValueChange={handleSpecializationChange}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Velg spesialisering" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableSpecializationsLoading ? (
                        <SelectItem value="loading" disabled>
                          Laster spesialiseringer...
                        </SelectItem>
                      ) : (
                        availableSpecializations.map((spec: Group) => (
                          <SelectItem key={spec.id} value={spec.id.toString()}>
                            {spec.name}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
              )}
          </div>

          <div className="flex justify-end space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setFormData(initialData);
                setIsEditing(false);
              }}
              disabled={isSubmitting}
            >
              Tilbakestill
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-tpBlue hover:bg-tpBlue/90"
            >
              {isSubmitting ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Lagrer...
                </>
              ) : (
                "Lagre endringer"
              )}
            </Button>
          </div>
        </form>
      ) : (
        // Read-only view
        <div className="space-y-6">
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground">
              Personlig informasjon
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-muted-foreground">Fornavn</div>
                <div>{formData.firstname}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Etternavn</div>
                <div>{formData.surname}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">E-post</div>
                <div>{formData.email}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Årstrinn</div>
                <div>{formData.year}. år</div>
              </div>
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground">
              Studieprogram og spesialisering
            </h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-muted-foreground">
                  Studieprogram
                </div>
                <div>
                  {programAndSpecialization?.program
                    ? getMembershipName(programAndSpecialization.program)
                    : "Ikke angitt"}
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">
                  Spesialisering
                </div>
                <div>
                  {programAndSpecialization?.specialization
                    ? getMembershipName(programAndSpecialization.specialization)
                    : "Ikke angitt"}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
