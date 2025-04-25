"use client";

import { trpc } from "@/server/api/trpc/client";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CalendarCheck, CalendarIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import TiptapEditor from "@/components/TiptapEditor";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { EventFormSchema, type EventFormValues } from "@/schemas";
import { PoolForm } from "./PoolForm";

interface EventFormProps {
  initialData?: EventFormValues;
  companies: { id: number; company_name: string }[];
  responsibles: { id: string; firstname: string; surname: string }[];
  groups: { id: number; name: string }[];
  studyPrograms: { id: number; name: string }[];
}

export function EventFormNew({
  initialData,
  companies,
  responsibles,
  groups,
  studyPrograms,
}: EventFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdEventId, setCreatedEventId] = useState<number | null>(null);
  const [isPoolDialogOpen, setIsPoolDialogOpen] = useState(false);

  // Get groups for pool permissions
  const { data: poolGroups, isLoading: loadingGroups } =
    trpc.groups.getAll.useQuery();

  // Initialize the form with default values
  const form = useForm<EventFormValues>({
    resolver: zodResolver(EventFormSchema),
    defaultValues: initialData || {
      title: "",
      description: "",
      active: false,
    },
  });

  // Get the createEvent mutation
  const createEvent = trpc.events.createEvent.useMutation({
    onSuccess: (data) => {
      if (data?.id) {
        setCreatedEventId(data.id);
        toast.success("Event created successfully");
        // Open pool dialog instead of redirecting
        setIsPoolDialogOpen(true);
      } else {
        // If no event ID, just redirect
        router.push("/arrangementer");
        router.refresh();
      }
    },
    onError: (error) => {
      toast.error(`Error creating event: ${error.message}`);
      setIsSubmitting(false);
    },
  });

  // Handle form submission
  const onSubmit = (data: EventFormValues) => {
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
  const handlePoolCreationSuccess = () => {
    toast.success("Pool added to event");
  };

  // Handle skipping pool creation
  const handleSkipPoolCreation = () => {
    setIsPoolDialogOpen(false);
    router.push("/arrangementer");
    router.refresh();
  };

  // Handle finishing event creation
  const handleFinishEventCreation = () => {
    setIsPoolDialogOpen(false);
    router.push("/arrangementer");
    router.refresh();
  };

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tittel</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Skriv inn tittel på arrangement"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Beskrivelse</FormLabel>
                <FormControl>
                  <TiptapEditor
                    content={field.value || ""}
                    onChange={field.onChange}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="start_time"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Start tidspunkt</FormLabel>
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
                            <span>Velg dato og tid</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value || undefined}
                        onSelect={field.onChange}
                        initialFocus
                      />
                      <div className="p-3 border-t border-border">
                        <Input
                          type="time"
                          value={
                            field.value ? format(field.value, "HH:mm") : ""
                          }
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
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="end_time"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Slutt tidspunkt</FormLabel>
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
                            <span>Velg dato og tid</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value || undefined}
                        onSelect={field.onChange}
                        initialFocus
                      />
                      <div className="p-3 border-t border-border">
                        <Input
                          type="time"
                          value={
                            field.value ? format(field.value, "HH:mm") : ""
                          }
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
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sted</FormLabel>
                <FormControl>
                  <Input placeholder="Sted for arrangementet" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="restaurant"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sted</FormLabel>
                <FormControl>
                  <Input
                    placeholder="Restaurant for arrangementet"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="company"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Bedrift</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(parseInt(value))}
                  value={field.value?.toString()}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Velg en bedrift" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {companies.map((company) => (
                      <SelectItem
                        key={company.id}
                        value={company.id.toString()}
                      >
                        {company.company_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="responsible"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Ansvarlig</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Velg en ansvarlig" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {responsibles.map((responsible) => (
                      <SelectItem key={responsible.id} value={responsible.id}>
                        {responsible.firstname} {responsible.surname}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="active"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>Aktivt arrangement</FormLabel>
                  <FormDescription>
                    Aktive arrangementer vises med en grønn banner på toppen av
                    siden.
                  </FormDescription>
                </div>
              </FormItem>
            )}
          />

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full md:w-auto"
          >
            {isSubmitting ? (
              <>
                <LoadingSpinner size={16} className="mr-2" />
                Lagrer...
              </>
            ) : (
              "Opprett arrangement"
            )}
          </Button>
        </form>
      </Form>

      {/* Pool Creation Dialog */}
      <Dialog open={isPoolDialogOpen} onOpenChange={setIsPoolDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Legg til påmeldingspooler</DialogTitle>
            <DialogDescription>
              Opprett påmeldingspooler for å kontrollere hvem som kan melde seg
              på arrangementet og når. Du kan opprette flere pooler med ulike
              tilgangsnivåer.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {createdEventId && (
              <>
                <div className="bg-amber-50 border border-amber-200 rounded-md p-4 mb-6">
                  <h3 className="text-amber-800 font-medium flex items-center gap-2 mb-2">
                    <CalendarCheck className="h-5 w-5" />
                    Arrangementet er opprettet!
                  </h3>
                  <p className="text-amber-700 text-sm">
                    Nå kan du opprette påmeldingspooler for å kontrollere hvem
                    som kan melde seg på. Du kan opprette flere pooler med ulike
                    tilgangsnivåer.
                  </p>
                  <p className="text-amber-700 text-sm mt-2">
                    <strong>Eksempler på pooler:</strong>
                  </p>
                  <ul className="text-amber-700 text-sm list-disc list-inside mt-1">
                    <li>En pool for førsteårsstudenter med 20 plasser</li>
                    <li>En pool for andreårsstudenter med 15 plasser</li>
                    <li>En VIP-pool for styremedlemmer som åpner tidligere</li>
                    <li>En åpen pool for alle studenter</li>
                  </ul>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Opprett ny pool</CardTitle>
                    <CardDescription>
                      Opprett en påmeldingspool for dette arrangementet
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <PoolForm
                      eventId={createdEventId}
                      onSuccess={handlePoolCreationSuccess}
                      groups={poolGroups || groups}
                      studyPrograms={studyPrograms}
                    />
                  </CardContent>
                </Card>

                <Separator />

                <div className="flex justify-between">
                  <Button variant="outline" onClick={handleSkipPoolCreation}>
                    Hopp over
                  </Button>
                  <Button onClick={handleFinishEventCreation}>Ferdig</Button>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
