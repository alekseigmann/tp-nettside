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
  const [selectedProgramId, setSelectedProgramId] = useState<number | null>(
    null
  );
  const [selectedSpecializationId, setSelectedSpecializationId] = useState<
    number | null
  >(null);

  // Fetch study programs (top-level groups) if not provided as props
  const { data: fetchedStudyPrograms, isLoading: loadingPrograms } =
    trpc.groups.getStudyPrograms.useQuery(undefined, {
      enabled: !propStudyPrograms,
    });

  // Use provided study programs or fetched ones
  const studyPrograms = propStudyPrograms || fetchedStudyPrograms;
  const isLoadingPrograms = !propStudyPrograms && loadingPrograms;

  // Fetch specializations based on selected program
  const { data: specializations, isLoading: loadingSpecializations } =
    trpc.groups.getSpecializations.useQuery(
      { id: selectedProgramId || 0 },
      { enabled: !!selectedProgramId }
    );

  // Initialize the form with default values
  const form = useForm<PoolFormValues>({
    resolver: zodResolver(PoolFormSchema),
    defaultValues: {
      name: "",
    },
  });

  // Debug log
  useEffect(() => {
    console.log("Selected Program ID:", selectedProgramId);
    console.log("Specializations:", specializations);
    console.log(
      "Current permission_group value:",
      form.getValues("permission_group")
    );
  }, [selectedProgramId, specializations, form]);

  // Get the createPool mutation
  const createPool = trpc.pools.createPool.useMutation({
    onSuccess: (data) => {
      toast.success("Pool created successfully");
      form.reset();
      setSelectedProgramId(null);
      setSelectedSpecializationId(null);
      if (onSuccess) {
        onSuccess(data);
      }
    },
    onError: (error) => {
      toast.error(`Error creating pool: ${error.message}`);
      setIsSubmitting(false);
    },
  });

  // Handle form submission
  const onSubmit = (data: PoolFormValues) => {
    setIsSubmitting(true);

    // Use the specialization ID if selected, otherwise use the program ID
    const permissionGroup = selectedSpecializationId || selectedProgramId;

    // Don't submit if no permission group is selected
    if (!permissionGroup) {
      toast.error("Please select a study program");
      setIsSubmitting(false);
      return;
    }

    // Convert dates to ISO strings for the API
    const formattedData = {
      ...data,
      event: eventId,
      permission_group: permissionGroup,
      activation_date: data.activation_date
        ? data.activation_date.toISOString()
        : undefined,
    };

    createPool.mutate(formattedData);
  };

  // Update the name field when a study program or specialization is selected
  useEffect(() => {
    if (selectedSpecializationId) {
      const specialization = specializations?.find(
        (s) => s.id === selectedSpecializationId
      );
      if (specialization) {
        form.setValue("name", specialization.name);
      }
    } else if (selectedProgramId) {
      const program = studyPrograms?.find((p) => p.id === selectedProgramId);
      if (program) {
        form.setValue("name", program.name);
      }
    }
  }, [
    selectedProgramId,
    selectedSpecializationId,
    studyPrograms,
    specializations,
    form,
  ]);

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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <FormLabel>Studieprogram</FormLabel>
            <Select
              onValueChange={(value) => {
                try {
                  const numValue = parseInt(value);
                  setSelectedProgramId(numValue);
                  // Reset specialization when program changes
                  setSelectedSpecializationId(null);
                  // Update form value
                  form.setValue("permission_group", numValue);
                } catch (error) {
                  console.error("Error parsing study program value:", error);
                }
              }}
              value={selectedProgramId?.toString() || ""}
            >
              <SelectTrigger>
                <SelectValue placeholder="Velg studieprogram" />
              </SelectTrigger>
              <SelectContent>
                {isLoadingPrograms ? (
                  <div className="flex justify-center p-2">
                    <LoadingSpinner size="sm" />
                  </div>
                ) : (
                  studyPrograms?.map((program) => (
                    <SelectItem key={program.id} value={program.id.toString()}>
                      {program.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            <p className="text-sm text-gray-500 mt-1">
              Velg studieprogram for denne poolen
            </p>
          </div>

          {selectedProgramId &&
            specializations &&
            specializations.length > 0 && (
              <div>
                <FormLabel>Spesialisering (valgfritt)</FormLabel>
                <Select
                  onValueChange={(value) => {
                    try {
                      if (value === "none") {
                        setSelectedSpecializationId(null);
                        form.setValue("permission_group", selectedProgramId);
                      } else {
                        const numValue = parseInt(value);
                        setSelectedSpecializationId(numValue);
                        form.setValue("permission_group", numValue);
                      }
                    } catch (error) {
                      console.error(
                        "Error parsing specialization value:",
                        error
                      );
                    }
                  }}
                  value={selectedSpecializationId?.toString() || "none"}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Velg spesialisering (valgfritt)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">Ingen spesialisering</SelectItem>
                    {loadingSpecializations ? (
                      <div className="flex justify-center p-2">
                        <LoadingSpinner size="sm" />
                      </div>
                    ) : (
                      specializations?.map((spec) => (
                        <SelectItem key={spec.id} value={spec.id.toString()}>
                          {spec.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <p className="text-sm text-gray-500 mt-1">
                  Velg spesialisering for denne poolen eller la stå tom for å
                  bruke studieprogrammet
                </p>
              </div>
            )}
        </div>

        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Navn på pool</FormLabel>
              <FormControl>
                <Input
                  placeholder="F.eks. 'Førsteårsstudenter' eller 'Åpen for alle'"
                  {...field}
                />
              </FormControl>
              <FormDescription>
                Gi poolen et beskrivende navn som indikerer hvem den er for
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="capacity"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center gap-2">
                <FormLabel>Kapasitet</FormLabel>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="max-w-xs">
                        Når kapasiteten er nådd, vil nye påmeldinger automatisk
                        gå til venteliste
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <FormControl>
                <Input
                  type="number"
                  placeholder="Antall plasser (valgfritt)"
                  {...field}
                  onChange={(e) => {
                    const value = e.target.value;
                    field.onChange(value === "" ? undefined : parseInt(value));
                  }}
                />
              </FormControl>
              <FormDescription>
                La stå tomt for ubegrenset kapasitet
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="activation_date"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <div className="flex items-center gap-2">
                <FormLabel>Aktiveringsdato</FormLabel>
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-4 w-4 text-muted-foreground cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="max-w-xs">
                        Poolen vil ikke være synlig for påmelding før denne
                        datoen
                      </p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </div>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? (
                        format(field.value, "PPP HH:mm")
                      ) : (
                        <span>Velg dato og tid (valgfritt)</span>
                      )}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    initialFocus
                  />
                  <div className="p-3 border-t border-border">
                    <Input
                      type="time"
                      value={field.value ? format(field.value, "HH:mm") : ""}
                      onChange={(e) => {
                        const [hours, minutes] = e.target.value.split(":");
                        const newDate = field.value
                          ? new Date(field.value)
                          : new Date();
                        newDate.setHours(parseInt(hours, 10));
                        newDate.setMinutes(parseInt(minutes, 10));
                        field.onChange(newDate);
                      }}
                    />
                  </div>
                </PopoverContent>
              </Popover>
              <FormDescription>
                Når poolen skal bli tilgjengelig for påmelding
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-tpBlue hover:bg-tpBlue/90"
          >
            {isSubmitting ? <LoadingSpinner size="sm" /> : "Opprett pool"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
