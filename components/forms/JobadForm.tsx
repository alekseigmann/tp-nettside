"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { createClient } from "@/utils/supabase/client"
import { Company, CompanyContact } from "@/app/global"

const formSchema = z.object({
    header: z
        .string(),
    
    deadline: z
        .date(),
    
    location: z
        .string(),

    position: z
        .string(),

    industry: z
        .array(z.string()), 

    contact_info: z
        .string(),

    year_level: z
        .array(z.number()), 
});

interface JobadFormProps {
    company: Company;
    // onSuccess: (newContact: CompanyContact) => void;
    // onError?: (error: Error) => void; 
}

export function JobadForm({ company }: JobadFormProps) {
  const supabase = createClient()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
        header: "",
        deadline: new Date(),
        location: "",
        position: "",
        industry: [],
        contact_info: "",
        year_level: [],

    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {

    //onSuccess();
    form.reset()
    
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="header"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Header</FormLabel>
              <FormControl>
                <Input placeholder="Job Header" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="deadline"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Deadline</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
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
              <FormLabel>Location</FormLabel>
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
              <FormLabel>Position</FormLabel>
              <FormControl>
                <Input placeholder="Job Position" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="industry"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Industry (comma-separated)</FormLabel>
              <FormControl>
                <Input
                  placeholder="e.g., IT, Finance"
                  {...field}
                  onChange={(e) =>
                    field.onChange(e.target.value.split(",").map((s) => s.trim()))
                  }
                />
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
              <FormLabel>Contact Info</FormLabel>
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
            <FormItem>
              <FormLabel>Year Level (comma-separated)</FormLabel>
              <FormControl>
                <Input
                  placeholder="e.g., 1, 2, 3"
                  {...field}
                  onChange={(e) =>
                    field.onChange(
                      e.target.value.split(",").map((n) => parseInt(n.trim(), 10))
                    )
                  }
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Submit</Button>
      </form>
    </Form>
  )
}
