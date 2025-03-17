"use client";

import { useState, useEffect } from "react";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { trpc } from "@/server/api/trpc/client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { EventFormSchema, type EventFormValues } from "@/schemas";
import {
  Stepper,
  StepperContent,
  StepperNavigation,
} from "@/components/ui/stepper";
import { EventDetailsStep } from "./event-steps/EventDetailsStep";
import { EventTimeLocationStep } from "./event-steps/EventTimeLocationStep";
import { EventCompanyStep } from "./event-steps/EventCompanyStep";
import { EventPoolsStep } from "./event-steps/EventPoolsStep";
import { EventSummaryStep } from "./event-steps/EventSummaryStep";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Card } from "@/components/ui/card";

interface EventStepperFormProps {
  companies: { id: number; company_name: string }[];
  responsibles: { id: string; firstname: string; surname: string }[];
  groups: { id: number; name: string }[];
  studyPrograms: { id: number; name: string }[];
}

export function EventStepperForm({
  companies,
  responsibles,
  groups,
  studyPrograms,
}: EventStepperFormProps) {
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdEventId, setCreatedEventId] = useState<number | null>(null);
  const [createdPools, setCreatedPools] = useState<any[]>([]);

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
      description: "Opprett påmeldingspooler",
    },
    { id: "summary", label: "Oppsummering", description: "Bekreft og opprett" },
  ];

  // Initialize the form with default values
  const methods = useForm<EventFormValues>({
    resolver: zodResolver(EventFormSchema),
    defaultValues: {
      title: "",
      description: "",
      active: false,
    },
    mode: "onChange",
  });

  // Get the createEvent mutation
  const createEvent = trpc.events.createEvent.useMutation({
    onSuccess: (data) => {
      if (data?.id) {
        setCreatedEventId(data.id);
        setIsSubmitting(false);
        toast.success("Arrangement opprettet!");
        // Move to the pools step
        setActiveStep(3);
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

  // Handle form submission
  const handleCreateEvent = (data: EventFormValues) => {
    setIsSubmitting(true);

    // Convert dates to ISO strings for the API
    const formattedData = {
      ...data,
      start_time: data.start_time ? data.start_time.toISOString() : undefined,
      end_time: data.end_time ? data.end_time.toISOString() : undefined,
    };

    createEvent.mutate(formattedData);
  };

  // Handle pool creation success
  const handlePoolCreated = (pool: any) => {
    setCreatedPools((prev) => [...prev, pool]);
    toast.success("Pool lagt til!");
  };

  // Handle next step
  const handleNext = async () => {
    console.log("handleNext called, activeStep:", activeStep);
    if (activeStep === 2) {
      // Validate and submit the form before moving to pools step
      try {
        const isValid = await methods.trigger();
        if (isValid) {
          const data = methods.getValues();
          handleCreateEvent(data);
        }
      } catch (error) {
        console.error("Form validation error:", error);
      }
    } else if (activeStep === steps.length - 1) {
      // Final step - redirect to events page
      router.push("/arrangementer");
      router.refresh();
    } else {
      // Just move to the next step
      setActiveStep((prev) => prev + 1);
    }
  };

  // Handle previous step
  const handlePrevious = () => {
    // If we're at the pools step and have created an event, we can't go back
    if (activeStep === 3 && createdEventId) {
      toast.info("Du kan ikke gå tilbake etter at arrangementet er opprettet");
      return;
    }

    setActiveStep((prev) => Math.max(0, prev - 1));
  };

  // Check if the current step is valid
  const isStepValid = async () => {
    if (activeStep === 0) {
      return await methods.trigger(["title", "description"]);
    } else if (activeStep === 1) {
      return await methods.trigger(["start_time", "end_time", "location"]);
    } else if (activeStep === 2) {
      return await methods.trigger(["company", "responsible"]);
    }
    return true;
  };

  // Handle step click
  const handleStepClick = async (step: number) => {
    // Don't allow clicking forward beyond the current step + 1
    if (step > activeStep + 1) return;

    // Don't allow going back from pools step if event is created
    if (activeStep === 3 && createdEventId && step < 3) {
      toast.info("Du kan ikke gå tilbake etter at arrangementet er opprettet");
      return;
    }

    // Validate current step before moving
    if (step > activeStep) {
      const valid = await isStepValid();
      if (!valid) return;
    }

    setActiveStep(step);
  };

  // For debugging
  useEffect(() => {
    console.log("Debug info:");
    console.log("- activeStep:", activeStep);
    console.log("- isSubmitting:", isSubmitting);
    console.log("- createdEventId:", createdEventId);
    console.log("- createdPools:", createdPools);
    console.log("- createdPools.length:", createdPools.length);

    // Calculate if next should be disabled
    const shouldBeDisabled =
      (activeStep < 3 && methods.formState.isSubmitting) ||
      isSubmitting ||
      (activeStep === 3 && createdEventId === null) ||
      (activeStep === 3 && createdPools.length === 0);

    console.log("- Next button should be disabled:", shouldBeDisabled);
  }, [activeStep, isSubmitting, createdEventId, createdPools]);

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
              onPoolCreated={handlePoolCreated}
              createdPools={createdPools}
            />
          </StepperContent>

          <StepperContent step={4} activeStep={activeStep}>
            <EventSummaryStep
              eventData={methods.getValues()}
              createdPools={createdPools}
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
              (activeStep === 3 && createdEventId === null) ||
              (activeStep === 3 && createdPools.length === 0)
            }
            isPreviousDisabled={activeStep === 3 && createdEventId !== null}
            isLoading={
              isSubmitting || (activeStep < 3 && methods.formState.isSubmitting)
            }
          />
        </Card>
      </div>
    </FormProvider>
  );
}
