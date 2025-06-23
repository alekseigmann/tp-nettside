"use client";

import { useState } from 'react';

const ApplyPage = () => {
  const [name, setName] = useState('');
  const [motivation, setMotivation] = useState('');
  const [role, setRole] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Søknad sendt!\nNavn: ${name}\nVerv: ${role}\nMotivasjon: ${motivation}`);
  };

  return (
    <main style={{fontFamily: 'sans-serif' }}>
      {/* Overskrift + video */}
      <section style={{ textAlign: 'center' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 300, margin: '2rem'  }}>Søk Teknologiporten!</h1>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem'}}>
          <iframe
            width="560"
            height="315"
            src="https://www.youtube.com/embed/YOUR_VIDEO_ID"
            title="Teknologiporten Video"
            frameBorder="0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </section>

      {/* Infotekst */}
      <section style={{ maxWidth: '75%', margin: '3rem auto', fontSize: '1rem', lineHeight: '1.6' }}>
        <p className="mb-4">
          Om noen år kommer du forhåpentligvis til å ha fått deg jobb et eller annet sted. Det er en fordel at dette «et-eller-annet-sted» er en bedrift du faktisk interesserer deg å jobbe for, og at jobben er noe du virkelig har lyst til å drive med. Hvert eneste semester jobber vi i Teknologiporten hardt for å gjøre jakten på din drømmejobb litt enklere.
        </p>
        <p className="mb-4">
          Over årene har Teknologiporten stått for hundrevis av vellykkede arrangementer, alle opp i mot vårt mål om at du og dine medstudenter skal komme i kontakt med næringslivet og deres fremtidige arbeidsgivere. Dette inkluderer karrieredager, bedriftspresentasjoner, caseløsninger og mye, mye mer.
        </p>
        <p className="mb-4">
          Har du lyst til å hjelpe dine medstudenter et steg nærmere drømmejobben? Teknologiporten drives utelukkende av engasjementet til omkring 40 frivillige studenter ved syv ulike linjeforeninger, og vi består av både bedriftskontakter, økonomiansvarlige, IT-utviklere og mer. Dette er et to-årig verv der du vil få en bred kompetanse om det å knytte studenter til næringslivet. Hvis du kunne tenke deg å være en del av et av Gløshaugens råeste verv, synes vi du burde sende inn en søknad før onsdag 28. august.
        </p>
        <p className="mb-4">
          <strong>NB!</strong> Teknologiporten er eid og drevet av 7 linjeforeninger: Aarhønen, Smørekoppen, Hybrida, EMIL, Leonardo, Bergstuderenes forening og Mannhullet. Dersom du er medlem i en av disse foreningene er du kvalifisert til å søke Teknologiporten. IT-gruppen tar også opp medlemmer utenfor de nevnte linjeforeningene.
        </p>
        <p className="mb-4">
          Videre kan du lese spesifikt om de ulike stillingene du kan søke på ved å trykke på de ulike tekstboksene.
        </p>
      </section>

      {/* Søknadsskjema */}
      <form onSubmit={handleSubmit} style={{ maxWidth: '600px', margin: '2rem auto' }}>
        <label>
          Fullt navn:
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            required
            style={{ display: 'block', width: '100%', marginBottom: '1rem' }}
          />
        </label>

        <label>
          Hvilket verv søker du?
          <select
            value={role}
            onChange={e => setRole(e.target.value)}
            required
            style={{ display: 'block', width: '100%', marginBottom: '1rem' }}
          >
            <option value="">Velg verv</option>
            <option value="Bedriftskontakt">Bedriftskontakt</option>
            <option value="IT">IT</option>
            <option value="Økonomi">Økonomi</option>
            <option value="Markedsføring">Markedsføring</option>
          </select>
        </label>

        <label>
          Motivasjon:
          <textarea
            value={motivation}
            onChange={e => setMotivation(e.target.value)}
            required
            style={{ display: 'block', width: '100%', height: '100px', marginBottom: '1rem' }}
          />
        </label>

        <button type="submit">Send søknad</button>
      </form>
    </main>
  );
};

export default ApplyPage;
