'use client'

import { Company, CompanyContact, Tpmember, Comment} from "@/app/global";
import { Button } from "../ui/button";
import { Separator } from "../ui/separator";
import { Input } from "../ui/input";
import { useCallback, useState } from "react";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
  } from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
  } from "@/components/ui/select"
import { Checkbox } from "../ui/checkbox";
import { ContactForm } from "../forms/ContactForm";
import { ScrollArea } from "@/components/ui/scroll-area"
import { createClient } from "@/utils/supabase/client";
import { User } from "@supabase/supabase-js";
import ArrowRightIcon from '@mui/icons-material/ArrowRight';


type companycardprops = {
    company: Company,
    contacts: CompanyContact[], 
    tpmembers: Tpmember[],
    comments: Comment[],
    user: User | null,
}


const Companycard = ({company, contacts, tpmembers, comments, user}: companycardprops) => {
    const [edit, setEdit] = useState(false)
    const [isOpen, setIsOpen] = useState(false)
    const supabase = createClient()

    const [current_contact, setCurrent_contact] = useState(contacts.filter(c => c.iscurrent == true))
    const [displayedContacts, setdisplayedContacts] = useState(contacts)
    const [displayedcomments, setDisplayedComments] = useState(comments)

    const [companydescription, setcompanydescription] = useState(company.description)

    const [commentText, setcommentText] = useState("")

    //Updates the current contact person for the company
    function setCurrent(id: number) {
        const updatedContacts = contacts.map(c =>
            c.id === id
              ? { ...c, iscurrent: true }
              : { ...c, iscurrent: false } 
          );
        setdisplayedContacts(updatedContacts)
        setCurrent_contact(updatedContacts.filter(c => c.iscurrent == true))
    }

    //Updates the person of contact or adds a new contact person to the DB
    function handleSheetClose() {
        console.log("Kontaktinfo endret")
        // displayedContacts.map(contact => (
        //     const {error} = await supabase
        //         .from("company_contact_person")
        //         .update(contact)
        // ))
    }

    //Adds new comment to the database
    async function addcomment() {
        if(commentText.length == 0) {
            return;
        }

        const newComment: Comment = {
            comment: commentText,                                 
            company: company.org_number,
            created_at: new Date().toISOString(),
            written_by: user?.id                   
        };

        const { error } = await supabase
            .from('comments') 
            .insert(newComment); 

        if (error) {
            console.error('Error inserting comment:', error.message);
            return;
        }
        
        setDisplayedComments((prevComments) => [...prevComments, newComment]);
        setcommentText("")
        
    }

    //Handles the successfull adding of a contactperson, defect because of the delay on states
    // Callback function to handle successful contact addition
    const handleContactSuccess = useCallback((newContact: CompanyContact) => {
        console.log("Kontaktperson lagt til!", newContact);
        setIsOpen(false); // Close the Sheet
        setdisplayedContacts(prevContacts => [...prevContacts, newContact]); // Update the contacts list
      }, []);

    return (
        <div className="flex flex-col ">
            {/* Card for the company displaying the logo */}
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

            {/* Buttons for handling the information */}
            <div className="flex flex-row rounded-2xl mt-8 px-8 py-4 space-x-8 w-full lg:w-3/4 xl:w-2/3">
                <Button className={edit ? "" : "bg-tpPink"} onClick={() => setEdit(!edit)}>{edit ? "Ferdig" : "Endre bedrift"}</Button>
                <Button className="bg-tpPink">Legg ut annonse</Button>
                <Button className="bg-tpPink">Slett</Button>

                {/* Sheet to handle the contact information on the company */}
                <Sheet open={isOpen} onOpenChange={(open) => {
                    setIsOpen(open);
                    if (!open) {
                        handleSheetClose();
                    }
                }}>
                    <SheetTrigger className="flex flex-row items-center px-4 rounded-sm bg-tpPink text-white">{contacts.length == 0 ? "Legg til Kontaktperson +": "Endre Kontaktperson"}</SheetTrigger>
                    <SheetContent>
                        {displayedContacts.length != 0  && (
                            <div>
                                <SheetHeader>
                                        <SheetTitle>Endre nåverende kontaktperson</SheetTitle>
                                    </SheetHeader>
                                    <SheetDescription className="mb-4">
                                        Marker den personen som er kontaktpersonen vår i bedriften
                                    </SheetDescription>
                                    {displayedContacts.map(contact => (
                                        <div key={contact.id} className="flex flex-row space-x-2 items-center my-2">
                                            <Checkbox className="p-2" id={contact.id} checked={contact.iscurrent} onClick={e => setCurrent(contact.id)}/>
                                            <p>
                                                {contact.name}
                                            </p>
                                        </div>
                                    ))}
                                <Separator className="my-8" />
                            </div>
                        )}

                        
                        <SheetTitle className="mb-8">Legg til ny Kontaktperson</SheetTitle>

                        <ContactForm companyId={company.org_number} onSuccess={handleContactSuccess}></ContactForm>

                        <div className="mt-8">Slette kontaktperson funksjon?</div>
                        
                    </SheetContent>
                </Sheet>
            </div>


            {/* Company information and contactpersons */}
            <div className="flex flex-row w-full h-4/3 p-2 space-x-4 mt-8">

                <div className="flex flex-col w-1/2 space-y-8 bg-white">

                    <h1 className="text-2xl font-semibold">Bedriftsinfo</h1>

                    <div className="flex flex-row items-center space-x-4">
                        <p className="w-1/4">Sist kontaktet:</p>
                        {/* Må endre verdi her til sist kontaktet, usikker på om det blir dato eller bare tekst.  */}
                        <Input value={company.key_account} disabled={!edit} className={`w-2/3 cursor-text ${!edit ? "border-none shadow-none" : ""}`}></Input> 
                    </div>

                    <div className="flex flex-row items-center space-x-4">
                        <p className="w-1/4 h-full items-start">Beskrivelse:</p>
                        <Textarea value={companydescription} disabled={!edit} className={`w-2/3 min-h-60 cursor-text ${!edit ? "border-none shadow-none resize-none" : ""}`}></Textarea>
                    </div>

                    <div className="flex flex-row items-center space-x-4">
                        <p className="w-1/4">Tp ansvarlig:</p>
                        <Select disabled={!edit}>
                            <SelectTrigger className={`w-2/3 cursor-text ${!edit ? "border-none shadow-none" : ""}`}>
                                <SelectValue placeholder={tpmembers.filter(mem => mem.id == company.responsible).map(mem => mem.name)}/>
                            </SelectTrigger>
                            <SelectContent>
                                {tpmembers.map((member, key) => (
                                <SelectItem id={member.id} key={key} value={member.id}>{member.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
            
                </div>

                {/* divider on the page */}
                <div className="mt-4 bg-tpPink w-[2px] text-tpPink"/>

                {/* Contact information on the company */}
                {displayedContacts.length == 0 ? (
                    <div className="flex flex-col w-1/2 bg-white ml-4">
                        <div className="flex flex-row items-center space-x-8">
                            <h1 className="text-2xl font-semibold">Kontaktperson</h1>
                        </div>
                        <p className="pl-4 pt-8">Ingen kontaktperson</p>
                    </div>
                ) : (
                    <div className="flex flex-col w-1/2 bg-white ml-4">

                        <div className="flex flex-row items-center space-x-8">
                            <h1 className="text-2xl font-semibold">Kontaktperson</h1>
                            <p>-Lagt inn: {new Date(current_contact[0].created_at).toLocaleDateString('en-GB')}</p>
                        </div>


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

                        <h2 className="text-xl font-semibold mt-10"> Tidligere kontaktpersoner:</h2>
                        <ul>
                            {displayedContacts.filter(c => c.iscurrent == false).map((contact, key) => (
                                <div className="flex flex-col ml-4 rounded-md  w-full md:flex-row md:space-x-8 2xl:w-3/4 p-2 my-2" key={key}>
                                    <p className="flex items-center">
                                        <ArrowRightIcon/>
                                        Navn: {contact.name}
                                    </p>
                                    <p className="flex items-center ">
                                        Tlf: {contact.phone}
                                    </p>
                                    <p className="flex items-center">
                                        Email: {contact.email}
                                    </p>                    
                                </div>
                            ))}
                        </ul>

                    </div>
                )
                
                }
                                
            </div>

            {/* The field for comments and discussion and previous events*/}
            <div className="flex flex-col md:flex-row w-full mt-16">

                <div className="flex flex-col w-1/2 ">
                    <h1 className="text-2xl font-semibold">Kommentarfelt</h1>
                    <div className="flex flex-row p-4 items-center space-x-4">
                        <Textarea value={commentText} onChange={e => setcommentText(e.target.value)} className="max-h-28 max-w-96 resize-none p-2"></Textarea>
                        <Button onClick={addcomment}>Legg til</Button>
                    </div>
                    <ScrollArea className=" w-full rounded-md p-2">
                        {displayedcomments.map((comment, key) => (
                            <div className="flex flex-col m-2" key={key}>
                                <div className="flex flex-row">
                                    <h1 className="flex flex-row items-center space-x-4">
                                        <p className="font-bold text-lg">{tpmembers.filter(mem => mem.id == comment.written_by).map(m => m.name)}</p>
                                        <p className="text-slate-500 text-sm">
                                            {new Date(comment.created_at).toLocaleDateString('nb-NO', {day: '2-digit',month: '2-digit',year: 'numeric',})}
                                        </p>
                                    </h1>
                                </div>
                                <div>
                                    {comment.comment}
                                </div>
                            </div>
                        ))}
                    </ScrollArea>
                </div>

                <div className="flex flex-col border-2 w-1/2 shadow-md rounded-[30px] items-center">
                    <h1 className="text-2xl font-semibold mt-4">Tidligere arrangementer</h1>
                    <p>Kommer når du minst venter det...</p>
                </div>
            </div>

        </div>
        
    )
}

export default Companycard;