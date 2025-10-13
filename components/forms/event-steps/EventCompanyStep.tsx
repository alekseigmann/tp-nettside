"use client";

import { Checkbox } from "@/components/ui/checkbox";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { EventFormValues } from "@/schemas";
import { useEffect } from "react";
import { useFormContext } from "react-hook-form";
import { toast } from "sonner";

interface EventCompanyStepProps {
  companies: { id: number; company_name: string }[];
  responsibles: { id: string; firstname: string; surname: string }[];
}

export function EventCompanyStep({
  companies,
  responsibles,
}: EventCompanyStepProps) {
  const {
    control,
    setValue,
    formState: { errors },
  } = useFormContext<EventFormValues>();

  useEffect(() => {
    if (Object.keys(errors).length == 0) return;

    console.log(errors);
    toast.error("Følgende feil oppstod:", {
      description: `
           ${Object.values(errors)
             .map((error) => `• ${error.message}`)
             .join("\n")}
        `,
    });
  }, [errors]);

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">
          Bedrift og ansvarlig
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Velg hvilken bedrift som holder arrangementet og hvem som er ansvarlig
        </p>
      </div>

      <FormField
        control={control}
        name="company"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Bedrift</FormLabel>
            <Select
              onValueChange={(value) => {
                field.onChange(Number.parseInt(value));
                const company = companies.find(
                  (company) => company.id === Number.parseInt(value)
                );

                setValue("company_full_name", company?.company_name ?? "");
              }}
              value={field.value?.toString()}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Velg en bedrift" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {companies.map((company) => (
                  <SelectItem key={company.id} value={company.id.toString()}>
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
        control={control}
        name="responsible"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Ansvarlig</FormLabel>
            <Select
              onValueChange={(value) => {
                field.onChange(value);
                const selected = responsibles.find(
                  (responsible) => responsible.id === value
                );
                setValue(
                  "responsible_full_name",
                  `${selected?.firstname} ${selected?.surname}`
                );
              }}
              value={field.value}
            >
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
        control={control}
        name="active"
        render={({ field }) => (
          <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 mt-6">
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
    </div>
  );
}
