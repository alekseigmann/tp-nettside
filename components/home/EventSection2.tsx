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
    <section className="pt-8 md:py-16 md:py-24  h-auto">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-xl md:text-4xl font-bold text-tpBlue mb-4">
            Relevante arrangementer for deg
          </h2>
          <p className="text-gray-700 text mx-12 md:mx-auto">
            Delta på våre arrangementer for å møte potensielle arbeidsgivere og
            utvide ditt nettverk.
          </p>
        </div>
        <div className="flex flex-row ">
          <EventCarousel events={events} companies={companies} />
        </div>
      </div>
    </section>
  );
}

//export default EventCarousel;
