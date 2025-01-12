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
import { CompanyContact } from "@/app/global"

const formSchema = z.object({
    name: z
    .string()
    .regex(/^[A-Za-z\s]+$/, { message: "Navn kan bare inneholde bokstaver" }),
    
    email: z
    .string()
    .email({ message: "Uglyldig email addresse" }),
    
    phone: z
    .string()
    .length(8, { message: "Telefonnummer må ha lengde 8" })
    .regex(/^[0-9]+$/, { message: "Telefonnummer kan bare inneholde tall" }),
})

interface ContactFormProps {
  companyId: number;
  onSuccess: (newContact: CompanyContact) => void;
  // onError?: (error: Error) => void; 
}

export function ContactForm({companyId, onSuccess}: ContactFormProps) {
  const supabase = createClient()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",

    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {

    const newContact: CompanyContact = {
      name: values.name,                                 
      email: values.email,
      phone: values.phone,
      company: companyId,
      iscurrent: true,
      created_at: new Date().toISOString(),                    
  };

    const {data: current, error: currenterror} = await supabase
      .from("company_contact_person")
      .select("*")
      .eq("company", companyId)
      .eq("iscurrent", true)

    if(current && current.length != 0) {
      const { error: inserterror} = await supabase
      .from("company_contact_person")
      .update({ iscurrent: false })
      .eq("id", current[0].id)
    }
    
    const { error } = await supabase
      .from("company_contact_person")
      .insert(newContact)

    if (error) {
      console.error('Error inserting contact:', error.message);
      return;
    }

    console.log("New contact successfully put into database")

    onSuccess(newContact);
    form.reset()
    
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Navn</FormLabel>
              <FormControl>
                <Input placeholder="Ole Nordmann" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder="ole.nordmann@gmail.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tlf</FormLabel>
              <FormControl>
                <Input placeholder="+47 123 45 678" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit">Legg til</Button>
      </form>
    </Form>
  )
}
