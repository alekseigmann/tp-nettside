'use client'

import { Company, CompanyContact } from "@/app/global";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import { Input } from "../ui/input";
import { useState } from "react";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
  } from "@/components/ui/sheet"
  import { Textarea } from "@/components/ui/textarea"





type companycardprops = {
    company: Company,
    contacts: CompanyContact[], 
}


const Companycard = ({company, contacts}: companycardprops) => {
    const [edit, setEdit] = useState(false)

    const current_contact = contacts.filter(c => c.iscurrent == true)

    return (
        <div className="flex flex-col ">

            <div className="flex flex-col border rounded-xl space-y-4 w-full sm:w-1/2 md:w-1/2 lg:w-1/3 p-4 shadow-lg">
                <img className="" src={company.logo_url} alt={`${company.name} Logo`} width={200} height={200} />
                <div className="flex flex-row space-x-2">
                    <p className="font-semibold">Bedriftsnavn:</p>
                    <p>{company.company_name}</p>
                </div>
                <div className="flex flex-row space-x-2">
                    <p className="font-semibold">Org.nr:</p>
                    <p>{company.org_number}</p>
                </div>
            </div>

            <div className="flex flex-row rounded-2xl mt-8 px-8 py-4 space-x-8 w-full lg:w-3/4 xl:w-2/3">
                <Button className={edit ? "" : "bg-tpPink"} onClick={() => setEdit(!edit)}>{edit ? "Ferdig" : "Endre bedrift"}</Button>
                <Button className="bg-tpPink">Legg ut annonse</Button>
                <Button className="bg-tpPink">Slett</Button>
                <Sheet>
                    <SheetTrigger className="flex flex-row items-center px-4 rounded-sm bg-tpPink text-white">Endre Kontaktinformasjon</SheetTrigger>
                    <SheetContent>
                        <SheetHeader>
                        <SheetTitle>Endre nåverende kontaktperson</SheetTitle>
                        <SheetDescription>
                            Marker den personen som er kontaktpersonen vår i bedriften
                        </SheetDescription>
                        <div>

                        </div>

                        <Separator />
                        <SheetTitle>Legg til ny Kontaktperson</SheetTitle>
                        
                        </SheetHeader>
                    </SheetContent>
                </Sheet>
            </div>


            {/* Company information and contactpersons */}
            <div className="flex flex-row w-full h-4/3 p-2 space-x-4 mt-8">

                <div className="flex flex-col w-1/2 space-y-8 bg-white">

                    <h1 className="text-2xl font-semibold">Bedriftsinfo</h1>

                    {/* <div className="flex flex-row items-center space-x-4">
                        <p className="w-1/4">Status:</p>
                        <Input disabled={!edit} className={`w-2/3 cursor-text ${!edit ? "border-none" : ""}`}></Input>
                    </div> */}

                    <div className="flex flex-row items-center space-x-4">
                        <p className="w-1/4">Adresse:</p>
                        <Input disabled={!edit} className={`w-2/3 cursor-text ${!edit ? "border-none" : ""}`}></Input>
                    </div>

                    <div className="flex flex-row items-center space-x-4">
                        <p className="w-1/4 h-full items-start">Beskrivelse:</p>
                        <Textarea disabled={!edit} className={`w-2/3 min-h-20 cursor-text ${!edit ? "border-none" : ""}`}></Textarea>
                    </div>

                    <div className="flex flex-row items-center space-x-4">
                        <p className="w-1/4">Tp ansvarlig:</p>
                        <Input disabled={!edit} className={`w-2/3 cursor-text ${!edit ? "border-none" : ""}`}></Input>
                    </div>

                    

                </div>

                <div className="mt-4 bg-tpPink w-[2px] text-tpPink"/>

                <div className="flex flex-col w-1/2 bg-white ml-4">
                        <h1 className="text-2xl font-semibold">Kontaktperson</h1>

                        <div className="flex flex-row items-center space-x-4 mt-8">
                            <p className="w-1/4 bg-white">Navn:</p>
                            <p className="font-semibold">{current_contact[0].name}</p>                    
                        </div>

                        <div className="flex flex-row items-center space-x-4 mt-4">
                            <p className="w-1/4">Tlf:</p>
                            <p className="font-semibold">{current_contact[0].phone}</p>
                        </div>

                        <div className="flex flex-row items-center space-x-4 mt-4">
                            <p className="w-1/4">Epost:</p>
                            <p className="font-semibold">{current_contact[0].email}</p>
                        </div>

                        <div className="flex items-center justify-center w-full mt-4">
                            <p>Lagt inn: {new Date(current_contact[0].created_at).toLocaleDateString('en-GB')}</p>
                        </div>

                        <h2 className="text-xl font-semibold mt-10"> Tidligere kontaktpersoner:</h2>
                        <ul>
                            {contacts.filter(c => c.iscurrent == false).map((contact, key) => (
                                <li key={key}>{contact.name}</li>
                            ))}
                        </ul>

                </div>

            </div>

            <div className="flex flex-col w-full mt-16">
                    <h1 className="text-2xl font-semibold">Kommentarfelt</h1>
            </div>

        </div>
        
    )
}

export default Companycard;