"use client";

import { useEffect, useState } from "react";
import {
  Carousel,
  CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { nb } from "date-fns/locale";
import EventCardFrontpage from "./user/EventCardFrontpage";

interface EventCarouselProps {
  events: Event[] | undefined;
}

export function EventCarousel({ events }: EventCarouselProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const companyLogos: Record<string, { logo: string; name: string }> = {
    "1": { logo: "/logoerKA/equinor_logo.png", name: "Equinor" },
    "2": { logo: "/logoerKA/dnv_trans.png", name: "DNV" },
    "3": { logo: "/logoerKA/EY_logo_2.png", name: "EY" },
    "4": { logo: "/logoerKA/equinor_logo.png", name: "Equinor" },
  };

  // Function to format date and time
  const formatDateTime = (
    dateString: string | null,
    timeString: string | null
  ) => {
    if (!dateString) return "02.02.2025 kl 16.00";

    try {
      // For the image example, we'll use a fixed format
      return `${format(parseISO(dateString), "dd.MM.yyyy", { locale: nb })} kl ${timeString || "16.00"}`;
    } catch (error) {
      return "02.02.2025 kl 16.00";
    }
  };

  return (
    <section className="py-16 md:py-24">
      <Carousel>
        <CarouselContent>
          <CarouselItem className="basis-1/3">
            <EventCardFrontpage />
          </CarouselItem>

          <CarouselItem className="basis-1/3">
            <EventCardFrontpage />
          </CarouselItem>

          <CarouselItem className="basis-1/3">
            <EventCardFrontpage />
          </CarouselItem>
        </CarouselContent>
      </Carousel>
    </section>
  );
}
