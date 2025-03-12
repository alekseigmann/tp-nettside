"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import type { Company, JobListing } from "@/app/global";
import { Button } from "@/app/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/app/components/ui/form";
import { Input } from "@/app/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import RichTextEditor from "../texteditor";
import { Checkbox } from "../ui/checkbox";
import { DatePicker } from "../ui/datepicker";

const industries = [
  "Bygg",
  "Energi",
  "Finans",
  "Økonomi",
  "Forsikring",
  "Forskning",
  "Industri",
  "IT",
  "Konsulent",
  "Logistikk",
  "Media",
  "Offentlig",
  "Petroleum",
  "Shipping",
];

const formSchema = z.object({
  header: z.string().nonempty("Header er påkrevd"),

  description: z.string().nonempty("Beskrivelse er påkrevd"),

  position: z.string().nonempty("Posisjon er påkrevd"),

  deadline: z.date(),

  location: z.string().nonempty("Sted er påkrevd"),

  industry: z.array(z.string()).nonempty("Industri er påkrevd"),

  contact_info: z.string().nonempty("Kontakt informasjon er påkrevd"),

  year_level: z.array(z.number()).nonempty("Årstrinn er påkrevd"),

  search_url: z.string().nonempty("Link for å søke er påkrevd"),
});

interface JobadFormProps {
  company: Company;
  // onSuccess: (newContact: CompanyContact) => void;
  // onError?: (error: Error) => void;
}

export function JobadForm({ company }: JobadFormProps) {
  const supabase = createClient();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      header: "",
      description: "",
      deadline: new Date(),
      location: "",
      position: "",
      industry: [],
      contact_info: "",
      year_level: [],
      search_url: "",
    },
  });

  async function onSubmit(values: any) {
    const newjobad: JobListing = {
      company: company.org_number,
      header: values.header,
      description: values.description,
      deadline: values.deadline,
      location: values.location,
      position: values.position,
      industry: values.industry,
      contact_info: values.contact_info,
      year_level: values.year_level,
      search_url: values.search_url,
    };

    try {
      const { data, error } = await supabase.from("jobads").insert([newjobad]);

      if (error) {
        console.error("Error inserting new jobad", error);
        return;
      }

      console.log("New jobad inserted", data);
      form.reset();

      router.push(`/admin_dashboard/companies/${company}`);
    } catch (error) {
      console.error("Error inserting new jobad", error);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 w-1/2">
        <FormField
          control={form.control}
          name="header"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-semibold text-md">Header</FormLabel>
              <FormControl>
                <Input placeholder="Job Header" {...field} />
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
              <FormLabel className="font-semibold text-md">
                Beskrivelse
              </FormLabel>
              <FormControl>
                <RichTextEditor
                  value={field.value || ""}
                  onChange={field.onChange} // Update form state when editor content changes
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="deadline"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel className="font-semibold text-md">
                Søknadsfrist
              </FormLabel>
              <FormControl>
                <Controller
                  control={form.control}
                  name="deadline"
                  render={({ field }) => (
                    <DatePicker value={field.value} onChange={field.onChange} />
                  )}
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
              <FormLabel className="font-semibold text-md">Sted</FormLabel>
              <FormControl>
                <Input placeholder="Job Location" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="position"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-semibold text-md">Stilling</FormLabel>
              <Controller
                control={form.control}
                name="position"
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="bg-white">
                      <SelectValue placeholder="Velg stillingstype" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Fast stilling">
                        Fast stilling
                      </SelectItem>
                      <SelectItem value="Deltid">Deltid</SelectItem>
                      <SelectItem value="Internship">Internship</SelectItem>
                      <SelectItem value="Trainee">Trainee</SelectItem>
                      <SelectItem value="Annet">Annet</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="industry"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel className="font-semibold text-md">Industri</FormLabel>
              <FormControl>
                <div className="grid grid-cols-2 gap-2 bg-white p-4 rounded-md border border-tpBlue">
                  {industries.map((industry) => (
                    <div
                      key={industry}
                      className="flex flex-row items-center space-x-2"
                    >
                      <Checkbox
                        className="w-4 h-4"
                        checked={field.value.includes(industry)}
                        onCheckedChange={(checked) => {
                          const newValues = checked
                            ? [...field.value, industry]
                            : field.value.filter((item) => item !== industry);
                          field.onChange(newValues);
                        }}
                      />
                      <p>{industry}</p>
                    </div>
                  ))}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="contact_info"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="font-semibold text-md">
                Kontakt informasjon
              </FormLabel>
              <FormControl>
                <Input placeholder="Contact Email or Phone" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="year_level"
          render={({ field }) => (
            <FormItem className="flex flex-col ">
              <FormLabel className="font-semibold text-md">Årstrinn</FormLabel>
              <FormControl>
                <div className="flex flex-row space-x-4">
                  {[1, 2, 3, 4, 5].map((level) => (
                    <div
                      key={level}
                      className="flex flex-row items-center space-x-1"
                    >
                      <Checkbox
                        className="rounded-full w-4 h-4"
                        value={level}
                        checked={field.value.includes(level)}
                        onCheckedChange={(checked) => {
                          const newValues = checked
                            ? [...field.value, level]
                            : field.value.filter((item) => item !== level);
                          field.onChange(newValues);
                        }}
                      />
                      <p>{level}</p>
                    </div>
                  ))}
                </div>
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
              <FormLabel className="font-semibold text-md">
                Link for å søke
              </FormLabel>
              <FormControl>
                <Input placeholder="Link for søknadsform" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Submit</Button>
      </form>
    </Form>
  );
}
