import { ExternalLink } from "lucide-react";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";

export function InfoAccordion() {
  return (
    <section className="py-20 bg-muted/30">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col items-center text-center mb-16">
          <h2 className="mb-6 text-3xl font-semibold md:text-4xl">
            Mer om Teknologiporten
          </h2>
          <p className="text-muted-foreground max-w-3xl">
            Utforsk mer detaljert informasjon om vår organisasjon, historie,
            partnere og linjeforeninger.
          </p>
        </div>

        <Accordion
          type="single"
          collapsible
          className="w-full space-y-0 divide-y border-t border-b"
        >
          <AccordionItem value="history" className="border-0 py-2">
            <AccordionTrigger className="px-0 hover:no-underline">
              Historie
            </AccordionTrigger>
            <AccordionContent className="px-0 pb-4">
              <div className="space-y-4 text-muted-foreground">
                <p>
                  Organisasjonen ble opprettet i 2002. Bakgrunnen for
                  etableringen var stor pågang fra bedrifter som ønsket å
                  profilere seg overfor studenter ved flere studieretninger.
                </p>
                <p>
                  Vanligvis har hver linjeforening ved NTNU sin egen
                  bedriftskontakt, som tar seg av karriererelaterte
                  arrangementer for sin linje. Dersom bedrifter ønsket å
                  profilere seg for flere linjeforeninger på en gang, måtte de
                  gå gjennom de enkelte organisasjonene én og én. Dette var både
                  kostbart og lite effektivt for bedriftene. For å dekke dette
                  behovet ble Teknologiporten opprettet. I løpet av kort tid
                  etablerte Teknologiporten seg som NTNUs ledende og foretrukne
                  bedriftskontakt for multidisiplinære selskaper.
                </p>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="partners" className="border-0 py-2">
            <AccordionTrigger className="px-0 hover:no-underline">
              Våre partnere
            </AccordionTrigger>
            <AccordionContent className="px-0 pb-4">
              <div className="space-y-6">
                <p className="text-muted-foreground">
                  Teknologiporten samarbeider med ledende bedrifter for å skape
                  de beste mulighetene for teknologistudenter ved NTNU. Våre
                  partnere er viktige støttespillere i vårt arbeid.
                </p>

                <div className="space-y-6">
                  <div className="border rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-semibold">DNV</h3>
                      <span className="text-sm font-medium text-primary">
                        Hovedsponsor
                      </span>
                    </div>
                    <p className="text-muted-foreground mb-4">
                      DNVs mål er å sikre liv, verdier og miljøet. Drevet fram
                      av dette målet gjør DNV det mulig for andre selskaper å
                      forbedre sikkerheten og bærekraftigheten i deres
                      virksomheter. Vi leverer klassifikasjon og teknisk
                      pålitelighetsanalyse sammen med programvare og uavhengig
                      ekspertrådgivning til maritim sektor, til olje- og
                      gass-sektoren, og til energibedrifter.
                    </p>
                    <a
                      href="https://www.dnv.no/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-primary hover:underline"
                    >
                      Besøk nettside
                      <ExternalLink className="ml-1 h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="student-unions" className="border-0 py-2">
            <AccordionTrigger className="px-0 hover:no-underline">
              Linjeforeningene vi representerer
            </AccordionTrigger>
            <AccordionContent className="px-0 pb-4">
              <div className="space-y-6">
                <p className="text-muted-foreground">
                  Teknologiporten representerer flere linjeforeninger ved NTNU.
                  Gjennom samarbeid med disse linjeforeningene kan vi tilby et
                  bredt spekter av arrangementer og muligheter for studenter fra
                  ulike studieretninger.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <StudentUnion
                    name="A/F Smørekoppen"
                    field="Maskinteknikk"
                    description="Linjeforeningen for maskinteknikk ved NTNU."
                    website="https://smorekoppen.no"
                  />

                  <StudentUnion
                    name="Emil"
                    field="Industriell økonomi og teknologiledelse"
                    description="Linjeforeningen for industriell økonomi og teknologiledelse ved NTNU."
                    website="https://emilweb.no"
                  />

                  <StudentUnion
                    name="Mannhullet"
                    field="Produktutvikling og produksjon"
                    description="Linjeforeningen for produktutvikling og produksjon ved NTNU."
                    website="https://mannhullet.no"
                  />

                  <StudentUnion
                    name="Leonardo"
                    field="Ingeniørvitenskap og IKT"
                    description="Linjeforeningen for ingeniørvitenskap og IKT ved NTNU."
                    website="https://leonardo.no"
                  />

                  <StudentUnion
                    name="Volvox & Alkymisten"
                    field="Bioteknologi og kjemi"
                    description="Linjeforeningen for bioteknologi og kjemi ved NTNU."
                    website="https://volvox.no"
                  />

                  <StudentUnion
                    name="Janus"
                    field="Industriell design"
                    description="Linjeforeningen for industriell design ved NTNU."
                    website="https://janus.org.ntnu.no"
                  />
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem
            value="detailed-organization"
            className="border-0 py-2"
          >
            <AccordionTrigger className="px-0 hover:no-underline">
              Organisasjonsdetaljer
            </AccordionTrigger>
            <AccordionContent className="px-0 pb-4">
              <div className="space-y-6">
                <h3 className="text-xl font-semibold">Non-profit</h3>
                <p className="text-muted-foreground">
                  Hele Teknologiportens inntekt går uavkortet tilbake til
                  linjeforeningene. Teknologiporten er en frivillig organisasjon
                  av og for studenter. Ingen mottar lønn for den jobben de gjør
                  i Teknologiporten. Overskuddet av inntektene vi mottar fra
                  bedriftene går uavkortet tilbake til studentene gjennom deres
                  respektive linjeforeninger, prosentvis etter hvilke
                  linjeforeninger som har vært hyppigst representert på
                  bedriftspresentasjonene gjennom året. Jo mer du deltar på våre
                  arrangementer, jo mer tjener linjeforeningen din på det!
                </p>

                <h3 className="text-xl font-semibold">
                  Hvem representerer vi?
                </h3>
                <p className="text-muted-foreground">
                  Teknologiporten eies av linjeforeningene ved det tidligere
                  IVT-fakultetet. Dette er studier som i stor grad er knyttet
                  til samme eller lignende deler av industrien. Studentene har
                  mange felles fag, jobber med samme typer problemstillinger, og
                  søker seg til lignende deler av industrien. I tillegg til
                  dette inviterer ofte Teknologiporten andre studieretninger til
                  å delta på våre arrangementer.
                </p>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="recruitment-details" className="border-0 py-2">
            <AccordionTrigger className="px-0 hover:no-underline">
              Bli medlem - Mer informasjon
            </AccordionTrigger>
            <AccordionContent className="px-0 pb-4">
              <div className="space-y-6">
                <div className="space-y-4">
                  <h3 className="text-xl font-semibold">Hvorfor bli medlem?</h3>
                  <p className="text-muted-foreground">
                    Som medlem i Teknologiporten får du:
                  </p>
                  <ul className="list-disc pl-5 text-muted-foreground space-y-1">
                    <li>Verdifull erfaring med bedriftskontakt</li>
                    <li>Et stort nettverk i næringslivet</li>
                    <li>Mulighet til å arrangere spennende arrangementer</li>
                    <li>Et sosialt miljø med engasjerte medstudenter</li>
                    <li>Relevant erfaring for arbeidslivet</li>
                  </ul>
                </div>

                <div className="space-y-4">
                  <h3 className="text-xl font-semibold">Vanlige spørsmål</h3>

                  <div>
                    <h4 className="font-medium">
                      Hvor mye tid tar det å være medlem?
                    </h4>
                    <p className="text-muted-foreground">
                      Som medlem i Teknologiporten forventes det at du deltar på
                      ukentlige møter og bidrar til arrangementer.
                      Arbeidsmengden varierer gjennom semesteret, men de fleste
                      bruker 5-10 timer i uken på Teknologiporten.
                    </p>
                  </div>

                  <div>
                    <h4 className="font-medium">
                      Hvilke stillinger kan jeg søke på?
                    </h4>
                    <p className="text-muted-foreground">
                      Vi har stillinger innen bedriftskontakt, markedsføring,
                      økonomi, IT og prosjektledelse. Ved opptak kan du rangere
                      hvilke stillinger du er interessert i.
                    </p>
                  </div>

                  <div>
                    <h4 className="font-medium">
                      Hva ser dere etter i søkere?
                    </h4>
                    <p className="text-muted-foreground">
                      Vi ser etter engasjerte studenter som ønsker å bidra til å
                      skape muligheter for teknologistudenter ved NTNU.
                      Tidligere erfaring er ikke et krav, men engasjement og
                      motivasjon er viktig.
                    </p>
                  </div>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </section>
  );
}

interface StudentUnionProps {
  name: string;
  field: string;
  description: string;
  website: string;
}

function StudentUnion({
  name,
  field,
  description,
  website,
}: StudentUnionProps) {
  return (
    <div className="border rounded-lg p-4">
      <h3 className="font-semibold">{name}</h3>
      <p className="text-sm text-muted-foreground">{field}</p>
      <p className="text-muted-foreground my-2">{description}</p>
      <a
        href={website}
        target="_blank"
        rel="noopener noreferrer"
        className="text-primary hover:underline text-sm"
      >
        Besøk nettside
      </a>
    </div>
  );
}
