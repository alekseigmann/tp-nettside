'use client'

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tpmember, Company } from "@/app/global"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { createClient } from "@/utils/supabase/client"
import Link from "next/link"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"



export default function Newcompaniy() {
    const router = useRouter()
    
    const [company_name, setCompany_name] = useState("")
    const [address, setAddress] = useState("")
    const [description, setDescription] = useState("")
    const [url, setUrl] = useState("")
    const [responsible, setResponsible] = useState("")

    const [contact_name, setContact_name] = useState("")
    const [contact_email, setContact_email] = useState("")
    const [contact_phone, setContact_phone] = useState("")
    const [contact_position, setContact_position] = useState("")

    const [tpmembers, setTpmembers] = useState<Tpmember[]>([])

    async function handleaddcompany() {
        // console.log(company_name, address, contact_email, description, url)

        const newCompany : Company = {
            company_name: company_name, 
            contact_person: contact_name,
            description: description,
            key_account: false, 
            responsible: responsible,
        }

        const {error} = await supabase.from('companies').insert(newCompany)

        if(!error) {
            router.push("/admin_dashboard/companies")
        }
    }


    const handleSelectResponsible = (value:string) => {
        setResponsible(value); // Update the state with the selected value
      };

    
    const supabase = createClient()

    useEffect(() => {
        
        (async () => {
          try {
            let { data, error } = await supabase
              .from('tp_members')      // Table name in your database
              .select('*');           // Select all columns, adjust as necessary
    
            if (error) throw error;
    
            // Set the fetched companies in state
            if(data) {
                setTpmembers(data);
            }
          } catch (error) {
            console.error('Error fetching companies:', error);
          }
        })();
      }, []);

    return (
        <div className="flex flex-col min-h-screen items-center">
            <h1 className="text-3xl font-semi m-10">Legg til en ny bedrift</h1>

            <div className="flex flex-col items-center w-2/3 rounded-lg p-8">
                <p className="mt-12 mb-4">Informasjon om bedriften:</p>
                <Input id="company_name" onChange={(e) => (setCompany_name(e.target.value))} className="w-2/3 m-4 shadow-md" placeholder="Navn..."></Input>
                <Input id="address" onChange={((e) => (setAddress(e.target.value)))} className="w-2/3 m-4 shadow-md" placeholder="Addresse..."></Input>
                <Textarea id="description" onChange={(e) => (setDescription(e.target.value))} className="w-2/3 m-4 p-2 shadow-md" placeholder="Beskrivelse..."></Textarea>
                <Input onChange={(e) => (setUrl(e.target.value))} id="url" className="w-2/3 m-4 shadow-md" placeholder="Hjemmeside URL..."></Input>
                
                <Select>
                    <SelectTrigger>Logo</SelectTrigger>
                </Select>
                
                <Select onValueChange={handleSelectResponsible}>
                    <SelectTrigger>
                        <SelectValue placeholder="Ansvarlig TP'er"></SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                        {tpmembers.map((member) => (
                            <SelectItem value={member.id} key={member.id}>{member.name}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <p className="mt-12 mb-4">Kontaktperson i bedriften:</p>
                <Input onChange={(e) => (setContact_name(e.target.value))} className="w-2/3 m-4 shadow-md" placeholder="Navn..."></Input>
                <Input className="w-2/3 m-4 shadow-md" placeholder="Email..."></Input>
                <Input className="w-2/3 m-4 shadow-md" placeholder="Tlf..."></Input>
                <Input className="w-2/3 m-4 shadow-md" placeholder="Stilling...?"></Input>
                
                <div className="flex flex-row justify-center w-full m-16 ">
                    <Button onClick={handleaddcompany}>Legg til bedrift</Button>
                </div>
            </div>
        </div>
    )
}