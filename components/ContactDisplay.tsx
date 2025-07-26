"use client";

import { useState } from "react";
import { Button } from "./ui/button";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "./ui/accordion";
import { useAuth } from "@/hooks/useAuth";
import type { User } from "@supabase/supabase-js";
import Link from "next/link";

type ContactProps = {
  user: User | null;
};

const ContactDisplay = ({ user }: ContactProps) => {
  const [generelt, setGenerelt] = useState(true);
  const [student, setStudent] = useState(false);
  const [bedrift, setBedrift] = useState(false);

  const [presentasjoner, setPresentasjoner] = useState(false);
  const [partner, setPartner] = useState(false);
  const [keyAccount, setKeyAccount] = useState(false);
  const [andreTilbud, setAndreTilbud] = useState(false);

  function handleclick(click: string) {
    if (click === "generelt") {
      setGenerelt(true);
      setStudent(false);
      setBedrift(false);
    } else if (click === "student") {
      setGenerelt(false);
      setStudent(true);
      setBedrift(false);
    } else if (click === "bedrift") {
      setGenerelt(false);
      setStudent(false);
      setBedrift(true);
    } else if (click === "presentasjoner") {
      if (presentasjoner) {
        setPresentasjoner(false);
        setPartner(false);
        setKeyAccount(false);
        setAndreTilbud(false);
        return;
      } else {
        setPresentasjoner(true);
        setPartner(false);
        setKeyAccount(false);
        setAndreTilbud(false);
      }
    } else if (click === "partner") {
      if (partner) {
        setPresentasjoner(false);
        setPartner(false);
        setKeyAccount(false);
        setAndreTilbud(false);
        return;
      } else {
        setPresentasjoner(false);
        setPartner(true);
        setKeyAccount(false);
        setAndreTilbud(false);
      }
    } else if (click === "keyAccount") {
      if (keyAccount) {
        setPresentasjoner(false);
        setPartner(false);
        setKeyAccount(false);
        setAndreTilbud(false);
        return;
      } else {
        setPresentasjoner(false);
        setPartner(false);
        setKeyAccount(true);
        setAndreTilbud(false);
      }
    } else if (click === "andreTilbud") {
      if (andreTilbud) {
        setPresentasjoner(false);
        setPartner(false);
        setKeyAccount(false);
        setAndreTilbud(false);
        return;
      } else {
        setPresentasjoner(false);
        setPartner(false);
        setKeyAccount(false);
        setAndreTilbud(true);
      }
    }
  }

  return (
    <div className="flex flex-col w-full h-full">
      <div className="flex flex-row w-full justify-center space-x-4 p-8">
        <Button
          className={`w-1/6 ${!generelt ? `bg-white text-tpBlue` : ``}`}
          onClick={(e) => handleclick("generelt")}
        >
          Generelt
        </Button>
        <Button
          className={`w-1/6 ${!student ? `bg-white text-tpBlue` : ``}`}
          onClick={(e) => handleclick("student")}
        >
          Student
        </Button>
        <Button
          className={`w-1/6 ${!bedrift ? `bg-white text-tpBlue` : ``}`}
          onClick={(e) => handleclick("bedrift")}
        >
          Bedrift
        </Button>
      </div>

      <div>
        {generelt && (
          <div className="flex flex-col w-full items-center h-full space-y-20">
            <div className="flex flex-col items-center sm:items-start sm:flex-row w-full justify-center space-y-8 sm:space-y-0 sm:space-x-4">
              <div className="flex flex-col w-1/2 md:w-1/4 lg:ml-28 md:ml-16 sm:ml-28 ml-0">
                <h1 className="text-xl">Post- og faktureringsadresse:</h1>
                <p className="mt-2">Teknologiporten</p>
                <p>Sentralbygg 1</p>
                <p>Gløshaugen NTNU</p>
                <p>7034 Trondheim</p>
              </div>
              <div className="flex flex-col w-1/2 md:w-1/4">
                <h1 className="text-xl">Kontakt</h1>
                <p className="mt-2">
                  <MailOutlineIcon />
                  post@teknologiporten.no
                </p>
              </div>
            </div>

            <div className="flex justify-center items-center border border-tpBlue rounded-lg w-2/3 h-96 mt-10">
              {/* <iframe
                            title="Google Maps"
                            width="100%"
                            height="100%"
                            frameBorder="0"
                            style={{ border: 0 }}
                            src="https://www.google.com/maps/embed/v1/place?key=AIzaSyBeRn9HdBhDyupVyrmmeaKvO1U4rmXo4cI&q=Teknologiporten,Sentralbygg+1,Gløshaugen+NTNU,7034+Trondheim"
                            allowFullScreen
                        ></iframe> */}
              Google
            </div>
          </div>
        )}
        {student && (
          <div className="flex flex-col w-full items-center h-full space-y-20">
            {student && !user && (
              <div className="flex flex-col lg:text-lg w-2/3 mt-10 lg:ml-80 md:ml-36">
                <h1 className="text-3xl font-bold">Lurer du på noe?</h1>
                <div className="mt-4">
                  <p className="w-2/3">
                    Sjekk vår FAQ under så får du muligens svar med en gang.
                    Hvis ikke vennligst benytt skjema under, så svarer vi deg så
                    fort som mulig. Vennligst{" "}
                    <a href="/sign-in" className="text-blue-400 font-bold">
                      logg inn
                    </a>{" "}
                    for å bruke innsendingskjema.
                    <p className="pt-8">
                      Om du ikke klarer å logge inn, send mail til:
                      post@teknologiporten.no.
                    </p>
                  </p>
                </div>
              </div>
            )}

            {student && user && (
              <div className="flex flex-col w-full items-center lg:text-lg mt-10">
                <div className="flex flex-col w-96">
                  <h1 className="text-3xl font-bold w-full">
                    Lurer du på noe?
                  </h1>
                  <div className="mt-4">
                    <p>
                      Sjekk vår FAQ under så får du muligens svar med en gang.
                      Hvis ikke vennligst benytt skjema under, så svarer vi deg
                      så fort som mulig.
                    </p>
                  </div>
                </div>
                <Link href={"/contact/student_schema"}>
                  <Button className="p-10 text-lg mt-10">
                    Send Inn Skjema her
                  </Button>
                </Link>
              </div>
            )}

            <div className="flex flex-col w-2/3 lg:ml-80 md:ml-36">
              <h1 className="text-3xl font-bold">FAQ</h1>
              <Accordion
                type="single"
                collapsible
                className="mt-6 space-y-6 w-3/4"
              >
                <AccordionItem
                  className="bg-white rounded-2xl p-6"
                  value="item-1"
                >
                  <AccordionTrigger className="text-md font-semibold">
                    Folk på samme linje som meg er invitert, men ikke jeg.
                    Hvorfor?
                  </AccordionTrigger>
                  <AccordionContent>
                    Du er mest sannsynlig registrert med feil linje.
                    Dobbeltsjekk på min profil om den er riktig. Hvis den er
                    feil, tar du kontakt med support på skjemaet under kontakt
                    oss.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem
                  className="bg-white rounded-2xl p-6"
                  value="item-2"
                >
                  <AccordionTrigger className="text-md font-semibold">
                    Jeg har meldt meg på en bedpress som jeg ikke kan møte på.
                    Nå er fristen for avmelding gått ut. Hva gjør jeg da?
                  </AccordionTrigger>
                  <AccordionContent>
                    Du kan fortsatt trykke meld av. Du vil da blir registrert
                    som sent avmeldt og det blir sendt en mail til de øverste på
                    ventelisten. Om en av disse godtar slipper du prikk. Om
                    ingen svarer vil du få en prikk som vanlig.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem
                  className="bg-white rounded-2xl p-6"
                  value="item-3"
                >
                  <AccordionTrigger className="text-md font-semibold">
                    Hvor ofte tilbakestilles prikker?
                  </AccordionTrigger>
                  <AccordionContent>
                    Prikker blir nullstilt hvert semester.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem
                  className="bg-white rounded-2xl p-6"
                  value="item-4"
                >
                  <AccordionTrigger className="text-md font-semibold">
                    Jeg er registrert med feil linje eller årstrinn. Hva gjør
                    jeg?
                  </AccordionTrigger>
                  <AccordionContent>
                    Velg typen "jeg er registrert med feil linje"- valget over
                    og deretter "Send inn". Vi vil åpne linjevalget for deg slik
                    at du kan velge den riktige linjen selv.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </div>
          </div>
        )}
        {bedrift && (
          <div className="flex flex-col w-full items-center h-full space-y-20">
            <div className="flex flex-col lg:text-lg w-2/3 mt-10 lg:ml-80 md:ml-36">
              <h1 className="text-3xl font-bold">Tjenester vi tilbyr</h1>
              <div className="mt-4">
                {/* <p>Sjekk vår FAQ under så får du muligens svar med en gang. Hvis ikke,</p>
                            <p>vennligst benytt skjema under, så svarer vi deg så fort som mulig.</p>
                            <p>Vennligst logg inn for å bruke innsendingskjema.</p>
                            <p>Om du ikke klarer å logge inn, send mail til: post@teknologiporten.no</p> */}
                <p className="w-2/3">
                  Teknologiporten er den bedriftskontakten ved NTNU som når ut
                  til et bredt spekter av teknologistudentene på NTNU.
                  Medlemsmassen vår teller flere tusen studenter, og vi har lang
                  erfaring med å arrangere både store og små arrangementer for
                  bedrifter som ønsker å profilere seg. 
                </p>
              </div>
            </div>

            <div className=" flex flex-row space-x-1 w-2/3">
              <Button
                className={`w-1/4 font-semibold rounded-l-3xl ${!presentasjoner ? `bg-white text-tpBlue` : ``}`}
                onClick={(e) => handleclick("presentasjoner")}
              >
                Presentasjoner
              </Button>
              <Button
                className={`w-1/4 font-semibold ${!partner ? `bg-white text-tpBlue` : ``}`}
                onClick={(e) => handleclick("partner")}
              >
                Partner
              </Button>
              <Button
                className={`w-1/4 font-semibold ${!keyAccount ? `bg-white text-tpBlue` : ``}`}
                onClick={(e) => handleclick("keyAccount")}
              >
                Key Account
              </Button>
              <Button
                className={`w-1/4 font-semibold rounded-r-3xl ${!andreTilbud ? `bg-white text-tpBlue` : ``}`}
                onClick={(e) => handleclick("andreTilbud")}
              >
                Andre tilbud
              </Button>
            </div>

            {presentasjoner && (
              <div className="flex flex-col bg-white shadow-md rounded-lg w-2/3 mt-10 p-4">
                <h1 className="text-3xl font-bold">Bedriftspresentasjoner</h1>
                <div className="mt-4">
                  <p className="w-full">
                    Teknologiporten arrangerer ukentlig bedriftspresentasjoner
                    på Campus Gløshaugen og ved ulike spisesteder i Trondheim
                    sentrum. Vi skreddersyr opplegg tilpasset bedriftens ønsker
                    og behov, og sørger selvfølgelig for god og treffsikker
                    markedsføring av arrangementet. Dette fører til at
                    Teknologiportens bedriftspresentasjoner vanligvis blir
                    fulltegnet i løpet av kort tid. Våre dyktige
                    bedriftskontakter kommer med råd og veiledning angående
                    gjennomføringen underveis i planleggingsprosessen for å
                    sikre et best mulig arrangement både for bedriften og
                    studentene. I etterkant av arrangementet vil bedriftene få
                    en fyldig tilbakemelding fra vår arrangementsansvarlig
                    basert på vedkommendes observasjoner, samt en vurdering fra
                    deltagende studenter basert på en kort spørreundersøkelse
                    som gjennomføres etter endt presentasjon.
                  </p>
                </div>
              </div>
            )}
            {partner && (
              <div className="flex flex-col bg-white shadow-md rounded-lg w-2/3 mt-10 p-4">
                <h1 className="text-3xl font-bold">Partner</h1>
                <div className="mt-4">
                  <p className="w-2/3">
                    Teknologiporten er den bedriftskontakten ved NTNU som når ut
                    til et bredt spekter av teknologistudentene på NTNU.
                    Medlemsmassen vår teller flere tusen studenter, og vi har
                    lang erfaring med å arrangere både store og små
                    arrangementer for bedrifter som ønsker å profilere seg. 
                  </p>
                </div>
              </div>
            )}
            {keyAccount && (
              <div className="flex flex-col bg-white shadow-md rounded-lg w-2/3 mt-10 p-4">
                <h1 className="text-3xl font-bold">Key Account</h1>
                <div className="mt-4">
                  <p className="w-2/3">
                    Teknologiporten er den bedriftskontakten ved NTNU som når ut
                    til et bredt spekter av teknologistudentene på NTNU.
                    Medlemsmassen vår teller flere tusen studenter, og vi har
                    lang erfaring med å arrangere både store og små
                    arrangementer for bedrifter som ønsker å profilere seg. 
                  </p>
                </div>
              </div>
            )}
            {andreTilbud && (
              <div className="flex flex-col bg-white shadow-md rounded-lg w-2/3 mt-10 p-4">
                <h1 className="text-3xl font-bold">
                  Intervju, stand og andre muligheter
                </h1>
                <div className="mt-4">
                  <p className="w-2/3">
                    Teknologiporten kan bistå bedrifter med ulike tjenester, for
                    eksempel mulighet for speed- intervjuer, workshops,
                    standplass på Gløshaugen, og øvrig annonsering ut mot
                    studenter. Mulighetene er mange, og Teknologiporten har
                    kompetansen som skal til for å gjennomføre dem! Ta kontakt
                    for en nærmere prat.
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-col w-full p-6 lg:p-2 lg:w-3/4 space-y-8">
              <h1 className="text-3xl font-bold mb-6">Kontaktpersoner</h1>

              <div className="flex flex-col md:flex-row w-full md:space-x-2 md:pb-10">
                <div className="flex flex-col w-full md:w-1/2 ">
                  <div className="flex flex-row items-center space-x-8 w-full">
                    <div className="flex flex-col w-1/2">
                      <h2 className="text-lg font-medium mb-4">
                        Bedriftspresentasjoner
                      </h2>
                      <p>
                        For booking eller mer informasjon om
                        bedriftspresentasjoner, ta kontakt med:
                      </p>
                      <p className="mt-2">Amalie Slinde, Bedriftsjef</p>
                      <p></p>
                      <p>+47 400 34 411 amalie.slinde@teknologiporten.no</p>
                    </div>
                    <img
                      className="w-1/3 rounded-md"
                      src="https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/tpmembers/amalisl.jpg"
                      alt=""
                    />
                  </div>
                </div>

                <div className="flex flex-col w-full md:w-1/2 ">
                  <div className="flex flex-row items-center space-x-8 w-full">
                    <div className="flex flex-col w-1/2">
                      <h2 className="text-lg font-medium mb-4">Faktura</h2>
                      <p>
                        Gjelder din henvendelse faktura eller lignende, ta
                        kontakt med:
                      </p>
                      <p className="mt-2">Oscar Undseth, Økonomiansvarlig</p>
                      <p>+47 479 49 094 oscar.undseth@teknologiporten.no</p>
                    </div>
                    <img
                      className="w-1/3 rounded-md"
                      src="https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/tpmembers/oscaru.jpg"
                      alt=""
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col md:flex-row w-full md:space-x-2">
                <div className="flex flex-col w-full md:w-1/2 ">
                  <div className="flex flex-row items-center space-x-8 w-full">
                    <div className="flex flex-col w-1/2">
                      <h2 className="text-lg font-medium mb-4">Prospective</h2>
                      <p>
                        For prospective eller for mer informasjon rundt dette,
                        ta kontakt med:
                      </p>
                      <p className="mt-2">Ingrid Løken-Hansen, Projektsjef</p>
                      <p>+47 915 87 610 ingrid.hansen@teknologiporten.no</p>
                    </div>
                    <img
                      className="w-1/3 rounded-md"
                      src="https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/tpmembers/ingloke.jpg"
                      alt=""
                    />
                  </div>
                </div>

                <div className="flex flex-col w-full md:w-1/2 ">
                  <div className="flex flex-row items-center space-x-8 w-full">
                    <div className="flex flex-col w-1/2">
                      <h2 className="text-lg font-medium mb-4">Generelt</h2>
                      <p>For andre henvendelser, ta kontakt med:</p>
                      <p className="mt-2">Håvard Hanem-Holstad, Leder</p>
                      <p>+47 902 57 804 havard.holstad@teknologiporten.no</p>
                    </div>
                    <img
                      className="w-1/3 rounded-md"
                      src="https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/tpmembers/haavhan.jpg"
                      alt=""
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContactDisplay;
