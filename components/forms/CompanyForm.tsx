"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Terminal } from "lucide-react"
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
import FileUpload from "../FileUpload"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"


const formSchema = z.object({
        org_number: z
        .string()
        .length(9, { message: "Organisasjonsnummer må være nøyaktig 9 sifre" }) // Exactly 9 characters
        .regex(/^\d+$/, { message: "Organisasjonsnummer må bare inneholde tall" }) // Must be numeric
        ,
        
        company_name: z
        .string()
        .nonempty({ message: "Firmanavn er påkrevd" }), 
        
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
    const [alert, setAlert] = useState(false)
    const [alertdescription, setAlertdescription] = useState("")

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
            setAlertdescription("Det finnes allerede et selskap med dette organisasjonsnummeret")
            setAlert(true)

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
            org_number: parseInt(values.org_number),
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
        setAlert(false)

      } catch (addcompanyerror) {
        console.error("An unexpected error occurred:", addcompanyerror)
      }
    }

    }

    return (
        <Form {...form}>            
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col w-1/2 space-y-8 ">
                {alert && (
                    <div className="absolute right-10 top-32 shadow-lg z-[999]">
                        <Alert className="bg-red-100 text-red-600 border border-red-600">
                            <Terminal className="h-4 w-4" />
                            <AlertTitle className="font-bold">Heads up!</AlertTitle>
                            <AlertDescription>
                                {alertdescription}
                            </AlertDescription>
                        </Alert>                    
                    </div>
                )}
                <FormField
                    control={form.control}
                    name="org_number"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Organisasjonsnummer</FormLabel>
                            <FormControl>
                                <Input type="string" placeholder="" {...field}></Input>
                            </FormControl>
                            <FormMessage/>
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
                            <FormMessage/>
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
                            <FormMessage/>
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
                            <FormMessage/>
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
