"use client";
import Link from "next/link";
import { EventCarousel } from "../EventCarousel";
import type { Company, Event } from "@/app/global";

interface EventsSectionProps {
  events: Event[] | undefined;
  companies: Company[];
}

export function EventSection2({ events, companies }: EventsSectionProps) {
  return (
    <section className="pt-8 pb-2 md:pt-16 md:pb-4 h-auto">
      <div className="container mx-auto px-4">
        <div className="text-center mb-6 md:mb-8">
          <h2 className="text-xl md:text-4xl font-bold text-tpBlue mb-4">
            Relevante arrangementer for deg
          </h2>
          <p className="text-gray-700 text mx-4 md:mx-auto">
            Delta på våre arrangementer for å møte potensielle arbeidsgivere og
            utvide ditt nettverk.
          </p>
        </div>
        <EventCarousel events={events} companies={companies} />
      </div>
    </section>
  );
}

//export default EventCarousel;
