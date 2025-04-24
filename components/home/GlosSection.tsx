import { Button } from "@/components/ui/button";

interface heroImages {
  picture: string;
}

interface GlosSectionProps {
  heroImages: string[];
}

export function GlosSection({ heroImages }: GlosSectionProps) {
  return (
    <section className="relative py-20 md:py-32">
      <div className="container mx-auto px-4 ">
        {heroImages.map((image) => (
          <img src={image} alt={"Glos"} className="" />
        ))}
      </div>
    </section>
  );
}
