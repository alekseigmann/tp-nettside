"use client";

import { trpc } from "@/server/api/trpc/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Card } from "@/components/ui/card";
import {
  Stepper,
  StepperContent,
  StepperNavigation,
} from "@/components/ui/stepper";
import {
  EventFormSchema,
  EventFormValues,
  EventUpdateSchema,
  EventUpdateValues,
} from "@/schemas";
import { EventCompanyStep } from "./event-steps/EventCompanyStep";
import { EventDetailsStep } from "./event-steps/EventDetailsStep";
import { EventPoolsStep } from "./event-steps/EventPoolsStep";
import { EventSummaryStep } from "./event-steps/EventSummaryStep";
import { EventTimeLocationStep } from "./event-steps/EventTimeLocationStep";

interface EventStepperFormProps {
  companies: { id: number; company_name: string }[];
  responsibles: { id: string; firstname: string; surname: string }[];
  groups: { id: number; name: string }[];
  studyPrograms: {
    id: number;
    name: string;
    specializations: { id: number; name: string }[];
  }[];
  defaultValues?: EventFormValues & { id?: number };
  isEditing?: boolean;
}

export function EventStepperForm({
  companies,
  responsibles,
  groups,
  studyPrograms,
  defaultValues,
  isEditing = false,
}: EventStepperFormProps) {
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdEventId, setCreatedEventId] = useState<number | null>(
    defaultValues?.id || null
  );

  // Define the steps
  const steps = [
    { id: "details", label: "Detaljer", description: "Tittel og beskrivelse" },
    { id: "time-location", label: "Tid og sted", description: "Når og hvor" },
    {
      id: "company",
      label: "Bedrift",
      description: "Velg bedrift og ansvarlig",
    },
    {
      id: "pools",
      label: "Påmelding",
      description: "Opprett påmeldingsgrupper",
    },
    {
      id: "summary",
      label: "Oppsummering",
      description: isEditing ? "Bekreft endringer" : "Bekreft og opprett",
    },
  ];

  // Initialize the form with default values
  const methods = useForm<EventFormValues>({
    resolver: zodResolver(EventFormSchema),
    defaultValues: defaultValues || {
      title: "",
      description: "",
      active: false,
      pools: [],
    },
    mode: "onChange",
  });

  // Get the createEvent and updateEvent mutations
  const createEvent = trpc.events.createEvent.useMutation({
    onSuccess: (data) => {
      if (data?.id) {
        setCreatedEventId(data.id);
        // Get pools from form state
        const pools = methods.getValues("pools");
        if (pools.length > 0) {
          // Create pools sequentially
          const createPoolsSequentially = async () => {
            try {
              for (const pool of pools) {
                await createPool.mutateAsync({
                  ...pool,
                  event: data.id,
                });
              }
              setIsSubmitting(false);
              toast.success("Arrangement og påmeldingsgrupper opprettet!");
              router.push("/arrangementer");
              router.refresh();
            } catch (error) {
              console.error("Error creating pools:", error);
              toast.error("Feil ved opprettelse av påmeldingsgrupper");
              setIsSubmitting(false);
            }
          };
          createPoolsSequentially();
        } else {
          setIsSubmitting(false);
          toast.success("Arrangement opprettet!");
          router.push("/arrangementer");
          router.refresh();
        }
      } else {
        toast.error("Noe gikk galt ved opprettelse av arrangement");
        setIsSubmitting(false);
      }
    },
    onError: (error) => {
      toast.error(`Feil ved opprettelse av arrangement: ${error.message}`);
      setIsSubmitting(false);
    },
  });

  const createPool = trpc.pools.createPool.useMutation({
    onError: (error) => {
      toast.error(`Feil ved opprettelse av påmeldingsgruppe: ${error.message}`);
      setIsSubmitting(false);
    },
  });

  const updatePool = trpc.pools.updatePool.useMutation({
    onError: (error) => {
      toast.error(`Feil ved oppdatering av påmeldingsgruppe: ${error.message}`);
      setIsSubmitting(false);
    },
  });

  const deletePool = trpc.pools.deletePool.useMutation({
    onError: (error) => {
      toast.error(`Feil ved sletting av påmeldingsgruppe: ${error.message}`);
      setIsSubmitting(false);
    },
  });

  const updateEvent = trpc.events.updateEvent.useMutation({
    onSuccess: async (data) => {
      if (data?.id) {
        // Get pools from form state
        const pools = methods.getValues("pools");
        const existingPools = defaultValues?.pools || [];

        if (pools.length > 0) {
          try {
            // Delete pools that are no longer in the form
            const poolsToDelete = existingPools.filter(
              (existingPool) =>
                !pools.some((newPool) => newPool.id === existingPool.id)
            );
            for (const pool of poolsToDelete) {
              if (pool.id) {
                await deletePool.mutateAsync(pool.id);
              }
            }

            // Update or create pools
            for (const pool of pools) {
              if (pool.id) {
                // Update existing pool
                await updatePool.mutateAsync({
                  id: pool.id,
                  data: {
                    name: pool.name,
                    capacity: pool.capacity,
                    activation_date: pool.activation_date,
                    permission_group: pool.permission_group,
                  },
                });
              } else {
                // Create new pool
                await createPool.mutateAsync({
                  ...pool,
                  event: data.id,
                });
              }
            }

            setIsSubmitting(false);
            toast.success("Arrangement og påmeldingsgrupper oppdatert!");
            router.push("/arrangementer");
            router.refresh();
          } catch (error) {
            console.error("Error updating pools:", error);
            toast.error("Feil ved oppdatering av påmeldingsgrupper");
            setIsSubmitting(false);
          }
        } else {
          setIsSubmitting(false);
          toast.success("Arrangement oppdatert!");
          router.push("/arrangementer");
          router.refresh();
        }
      } else {
        toast.error("Noe gikk galt ved oppdatering av arrangement");
        setIsSubmitting(false);
      }
    },
    onError: (error) => {
      toast.error(`Feil ved oppdatering av arrangement: ${error.message}`);
      setIsSubmitting(false);
    },
  });

  // Handle form submission
  const handleCreateEvent = async (data: EventFormValues) => {
    const formattedData = {
      ...data,
      start_time: data.start_time.toISOString(),
      end_time: data.end_time.toISOString(),
    };

    if (defaultValues?.id) {
      // For updates, we need to handle pools separately
      const { pools, ...eventData } = formattedData;
      
      updateEvent.mutate({
        id: defaultValues.id,
        data: eventData,
      });

      // Handle pool updates
      if (pools) {
        // Get existing pools for this event
        const existingPools = await trpc.pools.getByEvent.query(defaultValues.id);
        
        // Delete pools that are no longer in the form
        const poolsToDelete = existingPools.filter(
          (existingPool) => !pools.some((pool) => pool.id === existingPool.id)
        );
        
        for (const pool of poolsToDelete) {
          await deletePool.mutateAsync(pool.id);
        }

        // Update or create pools
        for (const pool of pools) {
          if (pool.id) {
            // Update existing pool
            await updatePool.mutateAsync({
              id: pool.id,
              data: {
                name: pool.name,
                capacity: pool.capacity,
                activation_date: pool.activation_date,
                permission_group: pool.permission_group,
              },
            });
          } else {
            // Create new pool
            await createPool.mutateAsync({
              event_id: defaultValues.id,
              name: pool.name,
              capacity: pool.capacity,
              activation_date: pool.activation_date,
              permission_group: pool.permission_group,
            });
          }
        }
      }
    } else {
      createEvent.mutate(formattedData);
    }
  };

  // Handle next step
  const handleNext = async () => {
    const validStep = await isStepValid();
    if (!validStep) return;

    if (activeStep === steps.length - 1) {
      // Final step - create event and redirect
      try {
        const isValid = await methods.trigger();
        if (isValid) {
          const data = methods.getValues();
          handleCreateEvent(data);
        }
      } catch (error) {
        console.error("Form validation error:", error);
      }
    } else {
      // Just move to the next step
      setActiveStep((prev) => prev + 1);
    }
  };

  // Handle previous step
  const handlePrevious = () => {
    setActiveStep((prev) => Math.max(0, prev - 1));
  };

  // Handle step click
  const handleStepClick = (stepIndex: number) => {
    if (stepIndex < activeStep) {
      setActiveStep(stepIndex);
    }
  };

  // Check if current step is valid
  const isStepValid = async () => {
    const fields = getStepFields(activeStep);
    if (!fields) return true;

    const result = await methods.trigger(fields);
    return result;
  };

  // Get fields to validate for each step
  const getStepFields = (step: number): Array<keyof EventFormValues> | undefined => {
    switch (step) {
      case 0: // Details
        return ["title", "description"];
      case 1: // Time and location
        return ["start_time", "end_time", "location"];
      case 2: // Company
        return ["company", "responsible"];
      case 3: // Pools
        return ["pools"];
      case 4: // Summary
        return [];
      default:
        return undefined;
    }
  };

  return (
    <FormProvider {...methods}>
      <div className="space-y-8">
        <Stepper
          steps={steps}
          activeStep={activeStep}
          onStepClick={handleStepClick}
          className="mb-8"
        />

        <Card className="p-6">
          <StepperContent step={0} activeStep={activeStep}>
            <EventDetailsStep />
          </StepperContent>

          <StepperContent step={1} activeStep={activeStep}>
            <EventTimeLocationStep />
          </StepperContent>

          <StepperContent step={2} activeStep={activeStep}>
            <EventCompanyStep
              companies={companies}
              responsibles={responsibles}
            />
          </StepperContent>

          <StepperContent step={3} activeStep={activeStep}>
            <EventPoolsStep
              eventId={createdEventId}
              groups={groups}
              studyPrograms={studyPrograms}
            />
          </StepperContent>

          <StepperContent step={4} activeStep={activeStep}>
            <EventSummaryStep
              eventData={methods.getValues()}
              createdPools={methods.getValues("pools")}
            />
          </StepperContent>

          <StepperNavigation
            activeStep={activeStep}
            steps={steps}
            onNext={handleNext}
            onPrevious={handlePrevious}
            isNextDisabled={
              (activeStep < 3 && methods.formState.isSubmitting) ||
              isSubmitting ||
              (activeStep === 3 && (methods.getValues("pools") || []).length === 0)
            }
            isPreviousDisabled={false}
            isLoading={
              isSubmitting || (activeStep < 3 && methods.formState.isSubmitting)
            }
          />
        </Card>
      </div>
    </FormProvider>
  );
}
