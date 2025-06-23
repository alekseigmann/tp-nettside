import React from "react";

export default function Linjeforeninger() {
  return (
    <div className="bg-Tp-bg text-black m-10 p-8 max-w-6xl mx-auto">
      <h1 className="text-5xl font-bold text-center mb-10">
        Linjeforeningene vi representerer
      </h1>

      <div className="space-y-6 text-lg leading-relaxed">
        <h2 className="text-2xl font-semibold">Kontrollenheten</h2>
        <p>
          Teknologiporten styres av et organ kalt Kontrollenheten. Her sitter
          styreleder og leder for bedriftskontakten i de respektive
          linjeforeningene. Dette organet bestemmer hvordan Teknologiporten skal
          styres.
        </p>
        <p>
          Linjene som styrer KE har til felles at de i stor grad er knyttet til
          samme eller lignende deler av industrien. Studentene har mange felles
          fag, jobber med samme typer problemstillinger, og søker seg til mange
          av de samme bedriftene.
        </p>
        <p>Teknologiporten eies av følgende linjeforeninger:</p>
      </div>

      <div className="mt-12 space-y-12">
        {[
          {
            name: "Aarhønen",
            img: "Aarhonen.png",
            kontakt: "https://aarhonen.no/kontakt/",
            studie: "http://www.ntnu.no/studier/mtbygg/",
            desc: "Aarhønen er linjeforeningen til studenter ved Bygg- og miljøteknikk. Sivilingeniørene i bygg- og miljøteknikk er ansvarlige for konstruksjon og drift av de systemene vi alle er avhengige av; veier, broer, forsyning av drikkevann, håndtering og rensing av avløpsvann, energiforsyning, tilrettelegging for boligbygging og utvikling av bymiljø.",
          },
          {
            name: "Mannhullet",
            img: "Mannhullet_logo.png",
            kontakt: "http://www.mannhullet.no/om",
            studie: "http://www.ntnu.no/studier/mtmart",
            desc: "Mannhullet er linjeforeningen til studenter ved Marin teknikk. Studiet gir grunnleggende og etterspurt kompetanse knyttet til havnæringene og andre næringer.",
          },
          {
            name: "EMIL",
            img: "EMIL.png",
            kontakt: "https://www.emilweb.no/kontakt/",
            studie: "http://www.ntnu.no/studier/mtenerg",
            desc: "EMIL er linjeforeningen til studenter ved Energi og Miljø. Studiet kombinerer energi- og prosessteknikk med elkraftteknikk slik at du får gode kunnskaper innenfor begge felter. De arbeider med løsninger på aktuelle problemstillinger og teknologiske utfordringer i energisektoren.",
          },
          {
            name: "Hybrida",
            img: "Hybrida.png",
            kontakt: "https://hybrida.no/kontakt_oss",
            studie: "http://www.ntnu.no/studier/mting",
            desc: "Hybrida er linjeforeningen til studenter ved Ingeniørvitenskap og IKT (I&IKT). Studiet gir kompetanse i å løse ingeniørproblemer ved bruk av informasjonsteknologi. Studiet vil føre til at studentene kan bygge bro mellom datatekniske og ingeniørfaglige utfordringer.",
          },
          {
            name: "Berg",
            img: "Berg.png",
            kontakt: "https://bergstud.no/bedrift/kontakt/",
            studie: "http://www.ntnu.no/studier/mtpetr",
            desc: "Bergstuderendes forening er linjeforeningen til studenter med Bergtekniske fag. Geologi og Tekniske Geofag lærer om Norges geologi, bergmekanikk og ingeniørgeologi, og mineralproduksjon. Petroleumsfag lærer om oljeleting, geofysikk og hvordan man kan utvinne olje- og gassressurser på de beste miljømessige og økonomiske vis. Materialteknologer lærer om metallurgi, industriprosesser og å oppfinne morgendagens materialer.",
          },
          {
            name: "Leonardo",
            img: "Leonardo.png",
            kontakt: "http://industrielldesign.com/bedrift",
            studie: "http://www.ntnu.no/studier/mtdesig",
            desc: "Leonardo er linjeforeningen til studenter ved Industriell design (MTDESIG). Som sivilingeniør i industriell design kan du blant annet jobbe med produktutvikling gjennom prosjekter i industrien, innenfor konsulentbransjen og med forskning og undervisning.",
          },
          {
            name: "Smørekoppen",
            img: "Smorekoppen.png",
            kontakt: "http://www.smorekoppen.no/kontaktoss/",
            studie: "http://www.ntnu.no/studier/mtprod",
            desc: "Smørekoppen er linjeforeningen til studenter ved Produktutvikling og produksjon. Studiet lærer hvordan nye produkter utvikles og produseres for å skape nye forretningsmuligheter.",
          },
        ].map(({ name, img, kontakt, studie, desc }) => (
          <div
            key={name}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center bg-gray-100 p-6 rounded-lg shadow-md"
          >
            <div className="md:col-span-2">
              <h3 className="text-2xl font-semibold mb-2">{name}</h3>
              <p className="text-gray-700 mb-2 bg-gray-50 p-6 pr-32 rounded-md shadow-sm">
                {desc}
              </p>
            </div>

            <div className="flex flex-col items-center text-center">
              <img
                className="w-48 h-auto mb-4"
                src={`https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/linjeforeninger/${img}`}
                alt={name}
              />
              <p className="text-sm text-gray-600">
                <strong>Kontakt:</strong>{" "}
                <a href={kontakt} className="text-blue-600 underline">
                  {kontakt}
                </a>
                <br />
                <strong>Studieinformasjon:</strong>{" "}
                <a href={studie} className="text-blue-600 underline">
                  {studie}
                </a>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
