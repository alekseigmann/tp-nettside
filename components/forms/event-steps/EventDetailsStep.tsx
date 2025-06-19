"use client";

import { useFormContext } from "react-hook-form";
import {
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import TiptapEditor from "@/components/TiptapEditor";
import type { EventFormValues } from "@/schemas";

export function EventDetailsStep() {
  const { control } = useFormContext<EventFormValues>();

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">
          Detaljer om arrangementet
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Fyll inn grunnleggende informasjon om arrangementet
        </p>
      </div>

      <FormField
        control={control}
        name="title"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Tittel</FormLabel>
            <FormControl>
              <Input placeholder="Skriv inn tittel på arrangement" {...field} />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={control}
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
    </div>
  );
}
