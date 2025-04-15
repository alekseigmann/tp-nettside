"use client";

import { useEffect, useState } from "react";

import {
  Carousel,
  CarouselApi,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";

import Link from "next/link";
import { EventCarousel } from "../EventCarousel";
import EventCardFrontpage from "../user/EventCardFrontpage";

interface EventsSectionProps {
  events: Event[] | undefined;
}

export function EventSection2({ events }: EventsSectionProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <section className="py-16 md:py-24 bg-tpPink">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-tpBlue mb-4">
            Relevante arrangementer for deg
          </h2>
          <p className="text-gray-700 max-w-2xl mx-auto">
            Delta på våre arrangementer for å møte potensielle arbeidsgivere og
            utvide ditt nettverk.
          </p>
        </div>
        <div className="flex flex-row bg-tpBlue">
          <EventCarousel events={events} />
        </div>
      </div>
    </section>
  );
}

//export default EventCarousel;
