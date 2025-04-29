import { Button } from "@/components/ui/button";

interface HeroImages {
  name: string;
  picture: string;
}

interface GlosSectionProps {
  heroImages: HeroImages[];
}

export function GlosSection({ heroImages }: GlosSectionProps) {
  return (
    <section className="relative w-full h-full overflow-hidden ">
      <div className="relative w-full h-full">
        <img
          src={heroImages[0].picture}
          alt={heroImages[0].name}
          className="object-cover w-full h-full"
        />

        <div className="absolute inset-0 bg-white opacity-20"></div>

        <div className="absolute inset-0 flex flex-col items-center justify-center space-y-10">
          <img
            src={heroImages[1].picture}
            alt={heroImages[1].name}
            className="w-1/2"
          />

          <h1 className="lg:text-4xl font-semi text-center text-tpBlue">
            Vi er broen mellom næringslivet og morgendagens helter
          </h1>
        </div>
      </div>
    </section>
  );
}
