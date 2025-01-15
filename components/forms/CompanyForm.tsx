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
import { Company, Tpmember } from "@/app/global"
import { Textarea } from "../ui/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import React, { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Controller } from "react-hook-form";
import FileUpload from "../FileUpload"

const formSchema = z.object({
        org_number: z
        .union([z.coerce.number(), z.literal("")]) // Accept empty string initially
        .refine((value) => value === "" || value >= 0, {
            message: "Organisasjonsnummer må være et positivt tall",
        }),
        
        company_name: z
        .string(),
        
        description: z
        .string()
        .max(300),

        responsible: z
        .string(),

        logo: z
        .instanceof(File)
        .refine((file) => {
          return file.type.startsWith("image/");
        }, { message: "Logoen må være et gyldig bildeformat" })
        .refine((file) => {
          const maxSizeInBytes = 2 * 1024 * 1024;
          return file.size <= maxSizeInBytes;
        }, { message: "Logoen må være mindre enn 2MB" }),

        key_account: z
        .boolean()
        
})

interface CompanyFormProps {
    tpMembers: Tpmember[],
}


export function CompanyForm({tpMembers}: CompanyFormProps) {
    const supabase = createClient()

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            org_number: "",
            company_name: "",
            description: "",
            responsible: "",
            logo: undefined,
            key_account: false
        },
    })

    async function onSubmit(values: z.infer<typeof formSchema>) {
        console.log("Form Submitted:", values)

    if (values) {
      try {
        //checks if the database already 
        const { data: existingCompany, error: fetchError } = await supabase
        .from("companies")
        .select("*")
        .eq("org_number", values.org_number)
        .single(); 

        if (fetchError && fetchError.code !== "PGRST116") {
            console.error("Error checking for existing company:", fetchError.message);
            return;
        }
    
        if (existingCompany) {
            console.log("Company already exists:", existingCompany);
            alert("A company with this organizational number already exists.");
            return;
        }

        //post logo to database
        const { data, error } = await supabase.storage
          .from('images')
          .upload(`company_logo/${values.logo.name}`, values.logo, {
            cacheControl: '3600',
            upsert: false,
          })

        if (error) {
          console.error("Error uploading logo:", error)
          return
        }
        
        //extract the url for the company url
        const {data: publicURL} = supabase.storage
          .from('images')
          .getPublicUrl(`company_logo/${values.logo.name}`)


        //Nå er URL hentet ut, så da kan det nye selskapet lages og legges til databasen

        const newCompany: Company = {
            org_number: values.org_number,
            company_name: values.company_name,
            description: values.description,
            key_account: values.key_account,
            responsible: values.responsible,
            logo_url: publicURL.publicUrl,           
        };
    
        const {error: addcompanyerror} = await supabase
            .from("companies")
            .insert(newCompany)

        if(addcompanyerror) {
            return addcompanyerror
        }


        console.log(newCompany)

        form.reset()

      } catch (addcompanyerror) {
        console.error("An unexpected error occurred:", addcompanyerror)
      }
    }

    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col w-1/2 space-y-8 ">
                <FormField
                    control={form.control}
                    name="org_number"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Organisasjonsnummer</FormLabel>
                            <FormControl>
                                <Input type="number" placeholder="" {...field}></Input>
                            </FormControl>
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="company_name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Navn på firma</FormLabel>
                            <FormControl>
                                <Input placeholder="" {...field}></Input>
                            </FormControl>
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Beskrivelse av selskapet</FormLabel>
                            <FormControl>
                                <Textarea placeholder="" {...field}></Textarea>
                            </FormControl>
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="logo"
                    render={({ field, fieldState  }) => (
                        <FormItem>
                            <FormLabel>Logo</FormLabel>
                            <FormControl>
                                <FileUpload field={field} error={fieldState.error} />
                            </FormControl>
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="responsible"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>TP-ansvarlig</FormLabel>
                            <FormControl>
                                <Select value={field.value} onValueChange={(value) => field.onChange(value)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Tp ansvarlig" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {tpMembers.map((tpmember, key) => (
                                            <SelectItem key={key} value={tpmember.id}>
                                                {tpmember.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </FormControl>
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="key_account"
                    render={({ field, fieldState }) => (
                        <FormItem>
                            <div className="flex flex-row items-center space-x-4">
                                <FormLabel>Key account</FormLabel>
                                <FormControl>
                                    <Switch checked={field.value} onCheckedChange={(checked) => field.onChange(checked)}></Switch>
                                </FormControl>
                            </div>
                        </FormItem>
                    )}
                />
                <Button type="submit">Legg til +</Button>
            </form>
        </Form>
    )
}
