import { Button } from "@/components/ui/button";

interface HeroSectionProps {
  heroImages: string[];
}

export function HeroSection({ heroImages }: HeroSectionProps) {
  return (
    <section className="relative bg-white overflow-hidden py-20 md:py-32">
      {/* Scattered images */}
      <div className="absolute hidden md:block rounded-lg overflow-hidden top-1/2 -translate-y-44 -left-6 rotate-12 h-64 w-48 shadow-xl">
        <img
          src={heroImages[0]}
          alt="Teknologiporten event"
          className="h-full w-full object-cover"
        />
      </div>
      <div className="absolute hidden md:block rounded-lg overflow-hidden top-1/2 -left-4 rotate-3 h-52 w-40 shadow-xl">
        <img
          src={heroImages[1]}
          alt="Teknologiporten event"
          className="h-full w-full object-cover"
        />
      </div>
      <div className="absolute hidden md:block rounded-lg overflow-hidden top-1/2 -translate-y-40 z-10 -right-6 -rotate-12 h-64 w-48 shadow-xl">
        <img
          src={heroImages[2]}
          alt="Teknologiporten event"
          className="h-full w-full object-cover"
        />
      </div>
      <div className="absolute hidden md:block rounded-lg overflow-hidden top-1/2 -right-4 z-0 -rotate-3 h-52 w-40 shadow-xl">
        <img
          src={heroImages[0]}
          alt="Teknologiporten event"
          className="h-full w-full object-cover"
        />
      </div>

      <div className="container mx-auto px-4 relative z-20">
        <div className="max-w-3xl mx-auto text-center mb-12">
          <img
            src="../logo/tp_helmork.png"
            alt="TP logo"
            className="h-24 md:h-32 object-contain mx-auto mb-6"
          />
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-tpBlue mb-6">
            NTNUs største multidisiplinære bedriftskontakt
          </h1>
          <p className="text-gray-700 text-lg md:text-xl mb-8">
            Vi kobler studenter med fremtidige arbeidsgivere gjennom
            arrangementer, bedriftspresentasjoner og karrieremuligheter.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              variant="outline"
              className="bg-tpBlue text-white hover:bg-white hover:text-tpBlue border-tpBlue"
            >
              For studenter
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="bg-white text-tpBlue border-tpBlue"
            >
              For bedrifter
            </Button>
          </div>
        </div>

        {/* Mobile-only images */}
        <div className="grid grid-cols-2 gap-4 mt-12 md:hidden">
          <div className="aspect-[4/3] rounded-xl overflow-hidden shadow-lg">
            <img
              src={heroImages[0]}
              alt="Teknologiporten event"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="aspect-[4/3] rounded-xl overflow-hidden shadow-lg">
            <img
              src={heroImages[1]}
              alt="Teknologiporten event"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
