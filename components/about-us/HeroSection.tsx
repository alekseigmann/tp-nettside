import Image from "next/image";

interface HeroSectionProps {
  imageUrl: string;
}

export function HeroSection({ imageUrl }: HeroSectionProps) {
  return (
    <section className="pt-32 pb-24">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6 flex flex-col items-center text-center gap-20">
        <div className="flex flex-col gap-5 max-w-2xl">
          <h1 className="text-4xl font-semibold lg:text-6xl">
            Oppdag mulighetene!
          </h1>
          <p className="text-lg text-muted-foreground">
            Teknologiporten er NTNUs største multidisiplinære bedriftskontakt.
            Vi skaper interesser og muligheter i næringslivet for
            teknologistudenter ved NTNU.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 w-full">
          <div className="size-full max-h-80 rounded-2xl bg-muted flex items-center justify-center overflow-hidden">
            <Image
              src="/logo/Kakestand.JPG"
              alt="Teknologiporten team"
              className="rounded-2xl object-cover"
              width={500}
              height={320}
              style={{ width: "100%", height: "100%" }}
            />
          </div>
          <div className="flex flex-col justify-between gap-10 rounded-2xl bg-muted p-10">
            <p className="text-sm text-muted-foreground">VÅR MISJON</p>
            <p className="text-lg font-medium">
              Vi skaper arenaer hvor teknologistudenter kan møte og bli kjent
              med sine fremtidige arbeidsgivere. Derfor er vårt slagord «Oppdag
              mulighetene!»
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
