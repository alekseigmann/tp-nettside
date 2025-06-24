"use client";

import ProfileImageUpload from "@/components/profile/ProfileImageUpload";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import useGroups from "@/hooks/useGroups";
import { cn } from "@/lib/utils";
import { trpc } from "@/server/api/trpc/client";
import type { TRPCClientErrorLike } from "@trpc/client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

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
  last_changed?: string;
  last_year_change?: string;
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

type FormDataType = ProfileEditorProps["initialData"];

interface UpdateData {
  userId: string;
  firstname?: string;
  surname?: string;
  email?: string;
  year?: number;
  profilePictureUrl?: string;
}

interface AssignStudyProgramParams {
  student: string;
  programId?: number;
  specializationId?: number;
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
  const [formData, setFormData] = useState<FormDataType>(initialData);
  const [dirtyFields, setDirtyFields] = useState<Set<keyof FormDataType>>(
    new Set()
  );
  const [selectedProgram, setSelectedProgram] = useState<number | null>(null);
  const [selectedSpecialization, setSelectedSpecialization] = useState<
    number | null
  >(null);
  const [initialProgram, setInitialProgram] = useState<number | null>(null);
  const [initialSpecialization, setInitialSpecialization] = useState<
    number | null
  >(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const utils = trpc.useContext();

  // Query hooks
  const { data: programAndSpecialization } =
    trpc.memberships.getStudentProgramAndSpecialization.useQuery(
      { student: initialData.userId },
      {
        enabled: !!initialData.userId,
      }
    );

  const { data: profile } = trpc.students.getProfile.useQuery({
    userId: initialData.userId,
  });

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
      const programId = programAndSpecialization.program.Group.id;
      setSelectedProgram(programId);
      setInitialProgram(programId);
    }
  }, [programAndSpecialization]);

  useEffect(() => {
    if (programAndSpecialization?.specialization?.Group) {
      const specId = programAndSpecialization.specialization.Group.id;
      setSelectedSpecialization(specId);
      setInitialSpecialization(specId);
    }
  }, [programAndSpecialization]);

  // Memoized helper to extract membership name
  const getMembershipName = useCallback((membership: Membership | null) => {
    if (!membership) return "Ikke angitt";
    return membership.Group?.name || "Ikke angitt";
  }, []);

  // Function to check if a date is within the last semester (6 months)
  const isWithinLastSemester = (dateStr?: string) => {
    if (!dateStr) return false;
    const changeDate = new Date(dateStr);
    const now = new Date();
    const currentYear = now.getFullYear();

    // First semester: January 1st to June 30th
    // Second semester: July 1st to December 31st
    const isFirstSemester = now.getMonth() < 6;

    const currentSemesterStart = new Date(
      currentYear,
      isFirstSemester ? 0 : 6, // Month 0 = Jan, 6 = July
      1
    );

    return changeDate >= currentSemesterStart;
  };

  // Check if fields should be disabled
  const isProgramDisabled = isWithinLastSemester(
    programAndSpecialization?.program?.last_changed
  );
  const isSpecializationDisabled = isWithinLastSemester(
    programAndSpecialization?.specialization?.last_changed
  );
  const isYearDisabled = isWithinLastSemester(profile?.last_year_change);

  console.log(profile);

  // Mutation hooks
  const updateStudentMutation = trpc.students.updateProfile.useMutation({
    onSuccess: () => {
      toast.success("Profil oppdatert!");
      // Invalidate the profile query to refetch the latest data
      utils.students.getProfile.invalidate({ userId: initialData.userId });
      setIsEditing(false);
    },
    onError: (error: TRPCClientErrorLike<any>) => {
      toast.error(`Feil ved oppdatering: ${error.message}`);
    },
  });

  const assignStudyProgramMutation =
    trpc.memberships.assignStudyProgram.useMutation({
      onSuccess: () => {
        // Invalidate queries to refetch the latest data
        utils.students.getProfile.invalidate({ userId: initialData.userId });
        utils.memberships.getStudentProgramAndSpecialization.invalidate({
          student: initialData.userId,
        });
      },
    });

  // Input change handlers
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setDirtyFields((prev) => {
      const newDirty = new Set(prev);
      if (value !== initialData[name as keyof typeof initialData]) {
        newDirty.add(name as keyof FormDataType);
      } else {
        newDirty.delete(name as keyof FormDataType);
      }
      return newDirty;
    });
  };

  const handleYearChange = (value: string) => {
    const yearValue = Number.parseInt(value, 10);
    setFormData((prev) => ({ ...prev, year: yearValue }));
    setDirtyFields((prev) => {
      const newDirty = new Set(prev);
      if (yearValue !== initialData.year) {
        newDirty.add("year" as keyof FormDataType);
      } else {
        newDirty.delete("year" as keyof FormDataType);
      }
      return newDirty;
    });
  };

  const handleProgramChange = (value: string) => {
    const programId = Number.parseInt(value, 10);
    setSelectedProgram(programId);
    setSelectedSpecialization(null);
  };

  const handleSpecializationChange = (value: string) => {
    setSelectedSpecialization(Number.parseInt(value, 10));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Only include dirty fields in the update
      const updateData: UpdateData = {
        userId: formData.userId,
      };

      // Always include year in the update if it's not disabled
      if (!isYearDisabled) {
        updateData.year = formData.year;
      }

      // Add other dirty fields
      dirtyFields.forEach((field) => {
        if (field !== "userId" && field !== "year" && field in formData) {
          const value = formData[field];
          if (value !== undefined) {
            (updateData as any)[field] = value;
          }
        }
      });

      // Only update profile if there are fields to update
      if (Object.keys(updateData).length > 1) {
        // > 1 because userId is always included
        await updateStudentMutation.mutateAsync(updateData);
      }

      // Only update program/specialization if they've changed
      const programChanged = selectedProgram !== initialProgram;
      const specializationChanged =
        selectedSpecialization !== initialSpecialization;

      if (programChanged || specializationChanged) {
        // Only proceed with the update if we have a valid program ID
        if (selectedProgram !== null) {
          await assignStudyProgramMutation.mutateAsync({
            student: formData.userId,
            programId: selectedProgram,
            specializationId: selectedSpecialization ?? undefined,
          });
          toast.success("Studieprogram og spesialisering oppdatert!");
        }
      }

      setIsEditing(false);
      // Reset dirty fields after successful submission
      setDirtyFields(new Set());
      setInitialProgram(selectedProgram);
      setInitialSpecialization(selectedSpecialization);
    } catch (error: any) {
      toast.error(`Feil ved oppdatering: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleProfileImageSuccess = (url: string) => {
    setFormData((prev) => ({ ...prev, profilePictureUrl: url }));
    setDirtyFields(
      (prev) => new Set([...prev, "profilePictureUrl" as keyof FormDataType])
    );
    updateStudentMutation.mutate({
      userId: formData.userId,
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
              <Label htmlFor="year">Årstrinn</Label>
              <Select
                value={formData.year.toString()}
                onValueChange={handleYearChange}
                disabled={isYearDisabled}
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
              {isYearDisabled && (
                <p className="text-sm text-muted-foreground">
                  Årstrinn kan ikke endres før neste semester
                </p>
              )}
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
                disabled={isProgramDisabled}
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
              {isProgramDisabled && (
                <p className="text-sm text-muted-foreground">
                  Studieprogram kan ikke endres før neste semester
                </p>
              )}
            </div>

            {selectedProgram &&
              availableSpecializations &&
              availableSpecializations.length > 0 && (
                <div className="space-y-2">
                  <Label htmlFor="specializationId">Spesialisering</Label>
                  <Select
                    value={selectedSpecialization?.toString() || ""}
                    onValueChange={handleSpecializationChange}
                    disabled={isSpecializationDisabled}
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
                  {isSpecializationDisabled && (
                    <p className="text-sm text-muted-foreground">
                      Spesialisering kan ikke endres før neste semester
                    </p>
                  )}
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
              Avbryt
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
