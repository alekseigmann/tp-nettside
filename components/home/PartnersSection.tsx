import { PartnerCarousel } from "@/components/PartnerCarousel";
import Link from "next/link";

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
    <section className="py-8 md:py-12 bg-transparent">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold text-tpBlue mb-4">
            Våre samarbeidspartnere
          </h2>
        </div>

        <div className="text-center text-lg md:text-xl mb-6">
          <p className="text-gray-700 max-w-2xl mx-auto">
            Hovedsamarbeidspartner
          </p>
        </div>

        <div className="w-auto h-auto mb-6">
          <Link
            href="https://www.dnv.no/"
            className="flex items-center justify-center h-auto p-4 rounded-md hover:bg-tpBg transition-colors"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src="https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/company_logo/dnv.png"
              alt="DNV Logo"
              className="h-40 md:h-48 w-auto mx-auto"
            />
          </Link>
        </div>

        <div className="text-center text-lg md:text-xl mb-6">
          <p className="text-gray-700 max-w-2xl mx-auto">Samarbeidspartnere</p>
        </div>
        <PartnerCarousel partners={partners} />
      </div>
    </section>
  );
}
