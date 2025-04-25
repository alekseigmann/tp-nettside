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
import { EventFormSchema, type EventFormValues } from "@/schemas";
import { EventCompanyStep } from "./event-steps/EventCompanyStep";
import { EventDetailsStep } from "./event-steps/EventDetailsStep";
import { EventPoolsStep } from "./event-steps/EventPoolsStep";
import { EventSummaryStep } from "./event-steps/EventSummaryStep";
import { EventTimeLocationStep } from "./event-steps/EventTimeLocationStep";

interface EventStepperFormProps {
  companies: { id: number; company_name: string }[];
  responsibles: { id: string; firstname: string; surname: string }[];
  groups: { id: number; name: string }[];
  studyPrograms: { id: number; name: string }[];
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
  const [createdPools, setCreatedPools] = useState<any[]>([]);

  // Define the steps
  const steps = [
    { id: "details", label: "Detaljer", descriptix: "Tittel og beskrivelse" },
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
    },
    mode: "onChange",
  });

  // Get the createEvent and updateEvent mutations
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

  const updateEvent = trpc.events.updateEvent.useMutation({
    onSuccess: (data) => {
      if (data?.id) {
        setIsSubmitting(false);
        toast.success("Arrangement oppdatert!");
        router.push("/arrangementer");
        router.refresh();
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
  const handleCreateEvent = (data: EventFormValues) => {
    setIsSubmitting(true);

    // Convert dates to ISO strings for the API
    const formattedData = {
      ...data,
      start_time: data.start_time ? data.start_time.toISOString() : undefined,
      end_time: data.end_time ? data.end_time.toISOString() : undefined,
    };

    if (isEditing && defaultValues?.id) {
      updateEvent.mutate({
        data: formattedData,
        id: defaultValues.id,
      });
    } else {
      createEvent.mutate(formattedData);
    }
  };

  // Handle pool creation success
  const handlePoolCreated = (pool: any) => {
    setCreatedPools((prev) => [...prev, pool]);
    toast.success("Pool lagt til!");
  };

  // Handle next step
  const handleNext = async () => {
    const validStep = await isStepValid();
    if (!validStep) return;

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
      return await methods.trigger([
        "start_time",
        "end_time",
        "location",
        "restaurant",
      ]);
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
