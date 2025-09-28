"use client";

import { useEffect } from "react";

const ApplyPage = () => {
  // Last inn Typeform embed-script
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://embed.typeform.com/embed.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  return (
    <main style={{ fontFamily: "sans-serif" }}>
      {/* Overskrift + video */}
      <section style={{ textAlign: "center" }}>
        <h1 style={{ fontSize: "2.5rem", fontWeight: 300, margin: "2rem" }}>
          Søk Teknologiporten!
        </h1>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginBottom: "2rem",
          }}
        >
          {/* Video */}
          <div
            style={{
              position: "relative",
              width: "100%",
              maxWidth: "800px",
              aspectRatio: "16 / 9",
              borderRadius: "12px",
              overflow: "hidden",
            }}
          >
            <iframe
              src="https://www.youtube.com/embed/rBTC66zx_fU"
              title="Opptaksvideo Teknologiporten 25/26"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                width: "100%",
                height: "100%",
                border: 0,
              }}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>
      </section>

      {/* Infotekst */}
      <section
        style={{
          maxWidth: "75%",
          margin: "3rem auto",
          fontSize: "1rem",
          lineHeight: "1.6",
        }}
      >
        <p className="mb-4">
          Om noen år kommer du forhåpentligvis til å ha fått deg jobb et eller
          annet sted. Det er en fordel at dette «et-eller-annet-sted» er en
          bedrift du faktisk interesserer deg å jobbe for, og at jobben er noe
          du virkelig har lyst til å drive med. Hvert eneste semester jobber vi
          i Teknologiporten hardt for å gjøre jakten på din drømmejobb litt
          enklere.
        </p>
        <p className="mb-4">
          Over årene har Teknologiporten stått for hundrevis av vellykkede
          arrangementer, alle opp i mot vårt mål om at du og dine medstudenter
          skal komme i kontakt med næringslivet og deres fremtidige
          arbeidsgivere. Dette inkluderer karrieredager, bedriftspresentasjoner,
          caseløsninger og mye, mye mer.
        </p>
        <p className="mb-4">
          Har du lyst til å hjelpe dine medstudenter et steg nærmere
          drømmejobben? Teknologiporten drives utelukkende av engasjementet til
          omkring 40 frivillige studenter ved syv ulike linjeforeninger, og vi
          består av både bedriftskontakter, økonomiansvarlige, IT-utviklere og
          mer. Dette er et to-årig verv der du vil få en bred kompetanse om det
          å knytte studenter til næringslivet. Hvis du kunne tenke deg å være en
          del av et av Gløshaugens råeste verv, synes vi du burde sende inn en
          søknad før onsdag 27. august.
        </p>
        <p className="mb-4">
          <strong>NB!</strong> Teknologiporten er eid og drevet av 7
          linjeforeninger: Aarhønen, Smørekoppen, Hybrida, EMIL, Leonardo,
          Bergstuderenes forening og Mannhullet. Dersom du er medlem i en av
          disse foreningene er du kvalifisert til å søke Teknologiporten.
          IT-gruppen tar også opp medlemmer utenfor de nevnte linjeforeningene.
        </p>
        <p className="mb-4">
          Videre kan du lese spesifikt om de ulike stillingene du kan søke på
          ved å trykke på de ulike tekstboksene.
        </p>
      </section>

      {/* Typeform-skjema */}
      <div style={{ marginTop: "4rem" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            marginTop: "4rem",
          }}
        >
          <iframe
            src="https://form.typeform.com/to/n4vx1vqg"
            title="Søk Teknologiporten"
            style={{
              width: "100%",
              maxWidth: "700px",
              height: "600px",
              border: "none",
            }}
            allow="camera; microphone; autoplay; encrypted-media;"
          ></iframe>
        </div>
      </div>
    </main>
  );
};

export default ApplyPage;
