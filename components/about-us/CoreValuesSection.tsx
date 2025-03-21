import { Building, Users, Briefcase } from "lucide-react";

export function CoreValuesSection() {
  return (
    <section className="py-20 bg-muted/30">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 flex flex-col items-center text-center gap-16">
        <div className="max-w-2xl">
          <h2 className="mb-4 text-3xl font-semibold md:text-4xl">
            Våre kjerneverdier
          </h2>
          <p className="text-muted-foreground">
            Teknologiporten drives av engasjerte studenter med fokus på å skape
            verdi for både studenter og bedrifter.
          </p>
        </div>
        <div className="grid gap-10 md:grid-cols-3 w-full">
          <div className="flex flex-col items-center text-center">
            <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-accent">
              <Building className="size-5" />
            </div>
            <h3 className="mt-2 mb-3 text-lg font-semibold">Non-profit</h3>
            <p className="text-muted-foreground">
              Våre inntekter går uavkortet tilbake til linjeforeningene. Ingen
              mottar lønn for den jobben de gjør i Teknologiporten.
            </p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-accent">
              <Users className="size-5" />
            </div>
            <h3 className="mt-2 mb-3 text-lg font-semibold">Tverrfaglig</h3>
            <p className="text-muted-foreground">
              Vi representerer hele bredden av teknologistudenter ved
              Gløshaugen. Vår styrke ligger i mangfoldet av studieretninger.
            </p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-accent">
              <Briefcase className="size-5" />
            </div>
            <h3 className="mt-2 mb-3 text-lg font-semibold">Døråpner</h3>
            <p className="text-muted-foreground">
              Vi åpner dørene inn mot næringslivet for deg. Gjennom våre
              arrangementer skaper vi kontakt mellom studenter og fremtidige
              arbeidsgivere.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
