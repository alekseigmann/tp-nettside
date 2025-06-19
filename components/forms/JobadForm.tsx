"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { trpc } from "@/server/api/trpc/client";
import { useRouter } from "next/navigation";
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
import TiptapEditor from "@/components/TiptapEditor";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { JobadFormSchema, type JobadFormValues } from "@/schemas";

// Industry options
const industryOptions = [
  "IT",
  "Finance",
  "Engineering",
  "Marketing",
  "Sales",
  "HR",
  "Design",
  "Research",
  "Consulting",
  "Other",
];

interface JobadFormProps {
  initialData?: JobadFormValues & { id?: number };
  companies: { org_number: number; company_name: string }[];
  isEditing?: boolean;
}

export function JobadFormSkeleton() {
  return (
    <div className="space-y-8">
      <Card className="p-6">
        <div className="space-y-6">
          {/* Title */}
          <div className="space-y-2">
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-10 w-full" />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Skeleton className="h-5 w-24" />
            <Skeleton className="h-64 w-full" />
          </div>

          {/* Position and Location */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-5 w-16" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>

          {/* Deadline and Company */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-10 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-5 w-20" />
              <Skeleton className="h-10 w-full" />
            </div>
          </div>

          {/* Contact Info */}
          <div className="space-y-2">
            <Skeleton className="h-5 w-32" />
            <Skeleton className="h-10 w-full" />
          </div>

          {/* Application URL */}
          <div className="space-y-2">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-4 w-64" />
          </div>

          {/* Industry */}
          <div className="space-y-4">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-4 w-64" />
            <div className="flex flex-wrap gap-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-8 w-20" />
              ))}
            </div>
          </div>

          {/* Year Level */}
          <div className="space-y-4">
            <Skeleton className="h-5 w-20" />
            <Skeleton className="h-4 w-64" />
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-8 w-8 rounded-full" />
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Submit Button */}
      <div className="flex justify-end">
        <Skeleton className="h-10 w-[200px]" />
      </div>
    </div>
  );
}

export function JobadForm({
  initialData,
  companies,
  isEditing = false,
}: JobadFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>(
    initialData?.industry || []
  );
  const [selectedYearLevels, setSelectedYearLevels] = useState<number[]>(
    initialData?.year_level || []
  );

  // Initialize the form with default values
  const form = useForm<JobadFormValues>({
    resolver: zodResolver(JobadFormSchema),
    defaultValues: initialData || {
      header: "",
      description: "",
      industry: [],
      year_level: [],
    },
  });

  // Get the createJob mutation
  const createJob = trpc.jobs.createJob.useMutation({
    onSuccess: () => {
      toast.success("Stillingsannonse opprettet");
      router.push("/jobads");
      router.refresh();
    },
    onError: (error) => {
      toast.error(`Error creating job ad: ${error.message}`);
      setIsSubmitting(false);
    },
  });

  // Get the updateJob mutation
  const updateJob = trpc.jobs.updateJob.useMutation({
    onSuccess: () => {
      toast.success("Stillingsannonse oppdatert");
      router.push("/jobads");
      router.refresh();
    },
    onError: (error) => {
      toast.error(`Error updating job ad: ${error.message}`);
      setIsSubmitting(false);
    },
  });

  // Show skeleton while loading initial data
  useEffect(() => {
    if (initialData || !isEditing) {
      setIsLoading(false);
    }
  }, [initialData, isEditing]);

  // Handle form submission
  const onSubmit = (data: JobadFormValues) => {
    setIsSubmitting(true);

    // Convert dates to ISO strings for the API
    const formattedData = {
      ...data,
      deadline: data.deadline ? data.deadline.toISOString() : undefined,
    };

    if (isEditing && initialData?.id) {
      updateJob.mutate({
        id: initialData.id,
        data: formattedData,
      });
    } else {
      createJob.mutate(formattedData);
    }
  };

  // Handle industry selection
  const toggleIndustry = (industry: string) => {
    setSelectedIndustries((prev) => {
      if (prev.includes(industry)) {
        return prev.filter((i) => i !== industry);
      } else {
        return [...prev, industry];
      }
    });

    // Update form value
    form.setValue(
      "industry",
      selectedIndustries.includes(industry)
        ? selectedIndustries.filter((i) => i !== industry)
        : [...selectedIndustries, industry]
    );
  };

  // Handle year level selection
  const toggleYearLevel = (year: number) => {
    setSelectedYearLevels((prev) => {
      if (prev.includes(year)) {
        return prev.filter((y) => y !== year);
      } else {
        return [...prev, year];
      }
    });

    // Update form value
    form.setValue(
      "year_level",
      selectedYearLevels.includes(year)
        ? selectedYearLevels.filter((y) => y !== year)
        : [...selectedYearLevels, year]
    );
  };

  if (isLoading) {
    return <JobadFormSkeleton />;
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="header"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tittel</FormLabel>
              <FormControl>
                <Input
                  placeholder="Skriv inn tittel på stillingsannonsen"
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
            name="position"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Stilling</FormLabel>
                <FormControl>
                  <Input
                    placeholder="F.eks. Sommerjobb, Fulltid, etc."
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="location"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Sted</FormLabel>
                <FormControl>
                  <Input placeholder="Arbeidssted" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="deadline"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Søknadsfrist</FormLabel>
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
                          format(field.value, "PPP")
                        ) : (
                          <span>Velg dato</span>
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
                  </PopoverContent>
                </Popover>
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
                  onValueChange={(value) =>
                    field.onChange(Number.parseInt(value, 10))
                  }
                  defaultValue={field.value?.toString()}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Velg bedrift" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {companies.map((company) => (
                      <SelectItem
                        key={company.org_number}
                        value={company.org_number.toString()}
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
        </div>

        <FormField
          control={form.control}
          name="contact_info"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Kontaktinformasjon</FormLabel>
              <FormControl>
                <Input placeholder="Kontaktperson eller e-post" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="search_url"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Søknadslenke</FormLabel>
              <FormControl>
                <Input placeholder="https://..." {...field} />
              </FormControl>
              <FormDescription>
                URL til søknadsskjema eller karriereside
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="industry"
          render={() => (
            <FormItem>
              <FormLabel>Bransje</FormLabel>
              <FormDescription>
                Velg relevante bransjer for stillingen
              </FormDescription>
              <div className="flex flex-wrap gap-2 mt-2">
                {industryOptions.map((industry) => (
                  <Badge
                    key={industry}
                    variant={
                      selectedIndustries.includes(industry)
                        ? "default"
                        : "outline"
                    }
                    className="cursor-pointer"
                    onClick={() => toggleIndustry(industry)}
                  >
                    {industry}
                  </Badge>
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="year_level"
          render={() => (
            <FormItem>
              <FormLabel>Årstrinn</FormLabel>
              <FormDescription>
                Velg relevante årstrinn for stillingen
              </FormDescription>
              <div className="flex flex-wrap gap-2 mt-2">
                {[1, 2, 3, 4, 5].map((year) => (
                  <Badge
                    key={year}
                    variant={
                      selectedYearLevels.includes(year) ? "default" : "outline"
                    }
                    className="cursor-pointer h-8 w-8 rounded-full flex items-center justify-center"
                    onClick={() => toggleYearLevel(year)}
                  >
                    {year}
                  </Badge>
                ))}
              </div>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end">
          {isSubmitting ? (
            <Skeleton className="h-10 w-[200px]" />
          ) : (
            <Button
              type="submit"
              className="w-full md:w-auto"
              disabled={isSubmitting}
            >
              {isEditing
                ? "Oppdater stillingsannonse"
                : "Opprett stillingsannonse"}
            </Button>
          )}
        </div>
      </form>
    </Form>
  );
}
