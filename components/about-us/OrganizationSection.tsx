import {
  Briefcase,
  CircleArrowRight,
  Files,
  Settings,
  Users,
} from "lucide-react";

export function OrganizationSection() {
  return (
    <section className="py-20">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 flex flex-col items-center text-center gap-16">
        <div className="max-w-2xl">
          <h2 className="mb-4 text-3xl font-semibold md:text-4xl">
            Vår organisasjon
          </h2>
          <p className="text-muted-foreground">
            Teknologiporten er i hovedsak organisert i fem undergrupper som
            sammen skaper verdi for studenter og bedrifter.
          </p>
        </div>
        <div className="grid gap-8 md:grid-cols-3 lg:grid-cols-5 w-full">
          <div className="flex flex-col items-center text-center">
            <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-accent">
              <Briefcase className="size-5" />
            </div>
            <h3 className="mt-2 mb-3 text-lg font-semibold">Bedriftsgruppen</h3>
            <p className="text-muted-foreground text-sm">
              Står for kjernevirksomheten ved å holde kontakt med bedriftene og
              ha hovedansvaret for bedriftspresentasjoner.
            </p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-accent">
              <CircleArrowRight className="size-5" />
            </div>
            <h3 className="mt-2 mb-3 text-lg font-semibold">
              Markedsføringsgruppen
            </h3>
            <p className="text-muted-foreground text-sm">
              Sørger for å profilere og markedsføre organisasjonen både eksternt
              til bedrifter og internt til studentene.
            </p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-accent">
              <Files className="size-5" />
            </div>
            <h3 className="mt-2 mb-3 text-lg font-semibold">
              Økonomimedarbeiderne
            </h3>
            <p className="text-muted-foreground text-sm">
              Fører regnskap og budsjett for hvert år, og sørger for at midlene
              fordeles riktig.
            </p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-accent">
              <Settings className="size-5" />
            </div>
            <h3 className="mt-2 mb-3 text-lg font-semibold">IT-gruppen</h3>
            <p className="text-muted-foreground text-sm">
              Lager og drifter nettsidene våre, og er ansvarlige for de tekniske
              systemene.
            </p>
          </div>
          <div className="flex flex-col items-center text-center">
            <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-accent">
              <Users className="size-5" />
            </div>
            <h3 className="mt-2 mb-3 text-lg font-semibold">Prosjektgruppen</h3>
            <p className="text-muted-foreground text-sm">
              Arbeider med å utvikle og gjennomføre Teknologiportens større
              karrierearrangementer.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
