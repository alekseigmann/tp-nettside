export function JoinUsSection() {
  return (
    <section className="py-20" id="join-us">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
        <div className="grid gap-10 md:grid-cols-2 items-center">
          <div className="text-center md:text-left">
            <p className="mb-10 text-sm font-medium text-muted-foreground">
              BLI MED I TEAMET
            </p>
            <h2 className="mb-2.5 text-3xl font-semibold md:text-4xl">
              Vi endrer hvordan studenter møter næringslivet
            </h2>
          </div>
          <div>
            <div className="mb-6 max-h-36 w-full rounded-xl bg-muted flex items-center justify-center">
              <p className="text-muted-foreground">Bli med i Teknologiporten</p>
            </div>
            <p className="text-muted-foreground">
              Har du et ønske om å bli en del av Teknologiporten? Vi har opptak
              én gang i året, hver høst. For å kunne søke må du tilhøre en av
              linjeforeningene som Teknologiporten representerer.
            </p>
            <p className="mt-4 text-muted-foreground">
              Mer informasjon kommer på siden når opptaket starter i august.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
