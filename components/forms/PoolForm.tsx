"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CalendarIcon, Info } from "lucide-react";
import { trpc } from "@/server/api/trpc/client";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { PoolFormSchema, type PoolFormValues } from "@/schemas";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { GroupSelectionTable } from "@/components/admin/GroupSelectionTable";

interface PoolFormProps {
  eventId: number;
  onSuccess?: (pool?: any) => void;
  groups: { id: number; name: string }[];
  studyPrograms?: { id: number; name: string }[];
}

export function PoolForm({
  eventId,
  onSuccess,
  groups,
  studyPrograms: propStudyPrograms,
}: PoolFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [groupSelection, setGroupSelection] = useState<{
    [key: string]: {
      years: boolean[];
      expanded?: boolean;
      capacity?: number;
      activationTime?: Date;
    };
  }>({});

  // Fetch study programs (top-level groups) if not provided as props
  const { data: fetchedStudyPrograms, isLoading: loadingPrograms } =
    trpc.groups.getStudyPrograms.useQuery(undefined, {
      enabled: !propStudyPrograms,
    });

  // Use provided study programs or fetched ones
  const studyPrograms = propStudyPrograms || fetchedStudyPrograms;
  const isLoadingPrograms = !propStudyPrograms && loadingPrograms;

  // Fetch specializations for all study programs
  const { data: allSpecializations, isLoading: loadingSpecializations } =
    trpc.groups.getAllSpecializations.useQuery();

  // Transform data for GroupSelectionTable
  const transformedPrograms = studyPrograms?.map((program) => ({
    id: program.id,
    name: program.name,
    specializations:
      allSpecializations
        ?.filter((spec) => spec.parent_group === program.id)
        .map((spec) => ({
          id: spec.id,
          name: spec.name,
        })) || [],
  }));

  // Initialize the form with default values
  const form = useForm<PoolFormValues>({
    resolver: zodResolver(PoolFormSchema),
    defaultValues: {
      name: "",
    },
  });

  // Get the createPool mutation
  const createPool = trpc.pools.createPool.useMutation({
    onSuccess: (data) => {
      toast.success("Pool opprettet");
      form.reset();
      setGroupSelection({});
      if (onSuccess) {
        onSuccess(data);
      }
    },
    onError: (error) => {
      toast.error(`Feil ved opprettelse av pool: ${error.message}`);
      setIsSubmitting(false);
    },
  });

  // Handle form submission
  const onSubmit = async (data: PoolFormValues) => {
    setIsSubmitting(true);

    // Create a pool for each selected group and year combination
    const selectedGroups = Object.entries(groupSelection).filter(
      ([_, value]) => value.years.some((year) => year)
    );

    if (selectedGroups.length === 0) {
      toast.error("Velg minst én gruppe og årstrinn");
      setIsSubmitting(false);
      return;
    }

    try {
      // Create pools for each selected group and year combination
      for (const [key, value] of selectedGroups) {
        const [type, id] = key.split("-");
        const groupId = parseInt(id);

        // Get the group name for the pool name
        const groupName = type === "program" 
          ? studyPrograms?.find(p => p.id === groupId)?.name
          : allSpecializations?.find(s => s.id === groupId)?.name;

        // Create a pool for each selected year
        value.years.forEach(async (isSelected, yearIndex) => {
          if (isSelected) {
            const year = yearIndex + 1;
            const poolData = {
              event: eventId,
              permission_group: groupId,
              name: `${groupName} - ${year}. år`,
              capacity: value.capacity,
              activation_date: value.activationTime
                ? value.activationTime.toISOString()
                : undefined,
            };

            await createPool.mutateAsync(poolData);
          }
        });
      }

      toast.success("Alle pooler opprettet");
    } catch (error) {
      console.error("Error creating pools:", error);
      toast.error("Feil ved opprettelse av pooler");
    }

    setIsSubmitting(false);
  };

  if (isLoadingPrograms || loadingSpecializations) {
    return (
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <Form {...form}>
      <div className="mb-6">
        <Alert className="bg-blue-50 border-blue-200">
          <Info className="h-4 w-4 text-blue-500" />
          <AlertTitle className="text-blue-700">Hva er en pool?</AlertTitle>
          <AlertDescription className="text-blue-600">
            En pool er en gruppe deltakere som kan melde seg på arrangementet.
            Du kan opprette flere pooler med ulike tilgangsnivåer og
            kapasiteter.
          </AlertDescription>
        </Alert>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="space-y-4">
          <FormLabel>Velg grupper og årstrinn</FormLabel>
          <GroupSelectionTable
            studyPrograms={transformedPrograms || []}
            onChange={setGroupSelection}
          />
          <FormDescription>
            Velg hvilke studieprogram og årstrinn som skal ha tilgang til arrangementet.
            For hvert valg vil det opprettes en egen påmeldingspool.
          </FormDescription>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full md:w-auto"
        >
          {isSubmitting ? (
            <>
              <LoadingSpinner size={16} className="mr-2" />
              Oppretter pooler...
            </>
          ) : (
            "Opprett pooler"
          )}
        </Button>
      </form>
    </Form>
  );
}
