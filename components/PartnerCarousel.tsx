"use client";

import { useEffect, useState } from "react";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import Link from "next/link";

interface Partner {
  name: string;
  logo: string;
  url: string;
}

interface PartnerCarouselProps {
  partners: Partner[];
}

export const PartnerCarousel = ({ partners }: PartnerCarouselProps) => {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  // Create a larger array by repeating partners to ensure smooth scrolling
  const extendedPartners = [...partners, ...partners, ...partners];

  useEffect(() => {
    if (!api) {
      return;
    }

    // Auto-scroll every 3 seconds
    const interval = setInterval(() => {
      if (api.selectedScrollSnap() + 1 === api.scrollSnapList().length) {
        setCurrent(0);
        api.scrollTo(0);
      } else {
        api.scrollNext();
        setCurrent(current + 1);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [api, current]);

  return (
    <div className="w-full">
      <Carousel setApi={setApi} className="w-full">
        <CarouselContent>
          {extendedPartners.map((partner, index) => (
            <CarouselItem
              key={index}
              className="basis-1/2 md:basis-1/3 lg:basis-1/6"
            >
              <Link
                href={partner.url}
                className="flex items-center justify-center h-24 p-4 rounded-md hover:bg-tpBg transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                <img
                  src={partner.logo}
                  alt={`${partner.name} Logo`}
                  className="max-h-full max-w-full object-contain"
                />
              </Link>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </div>
  );
};
