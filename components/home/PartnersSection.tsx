import { PartnerCarousel } from "@/components/PartnerCarousel";

interface Partner {
  name: string;
  logo: string;
  url: string;
}

interface PartnersSectionProps {
  partners: Partner[];
}

export function PartnersSection({ partners }: PartnersSectionProps) {
  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-tpBlue mb-4">
            Våre samarbeidspartnere
          </h2>
          <p className="text-gray-700 max-w-2xl mx-auto">
            Vi er stolte av å samarbeide med ledende bedrifter i Norge
          </p>
        </div>

        <PartnerCarousel partners={partners} />
      </div>
    </section>
  );
}
