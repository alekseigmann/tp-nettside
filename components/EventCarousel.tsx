"use client";

import { useEffect, useState } from "react";
import {
  Carousel,
  type CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Link from "next/link";
import { format, parseISO } from "date-fns";
import { nb } from "date-fns/locale";
import EventCardFrontpage from "./user/EventCardFrontpage";
import { Utensils, MapPin, Calendar, Clock } from "lucide-react";
import type { Company, Event } from "@/app/global";
import { get } from "lodash";

interface EventCarouselProps {
  events: Event[] | undefined;
  companies: Company[];
}

export const EventCarousel = ({ events, companies }: EventCarouselProps) => {
  const formatTime = (timeString: string | null) => {
    if (!timeString) return "16.00";
    try {
      return format(parseISO(timeString), "HH:mm", { locale: nb });
    } catch (error) {
      return "16.00";
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "02.02.2025";
    try {
      return format(parseISO(dateString), "dd.MM.yyyy", { locale: nb });
    } catch (error) {
      return "02.02.2025";
    }
  };

  function getCompanyLogo(companyId: number | null) {
    if (!companyId) return null;
    const company = companies.find(
      (c) => c.id === companyId || c.org_number === companyId
    );
    return company?.logo_url || null;
  }

  return (
    <section className="w-full h-auto">
      <Carousel className="w-full">
        <CarouselContent
          className={`flex flex-col gap-4 md:flex-row md:justify-center ${
            events && events.length < 3 ? "md:justify-center" : ""
          }`}
        >
          {events && events.length > 0 ? (
            events.map((event: Event, index: number) => (
              <CarouselItem
                key={index}
                className="basis-full md:basis-1/2 lg:basis-1/3 flex justify-center"
              >
                {/* Mobile view */}

                <div className="md:hidden w-full mx-2 bg-white shadow-sm rounded-3xl p-4 flex flex-col gap-3">
                  <h3 className="font-bold text-lg text-tpBlue text-center leading-tight break-words">
                    {event.title}
                  </h3>

                  <div className="flex justify-center">
                    <img
                      src={getCompanyLogo(event.company) || ""}
                      alt="Company Logo"
                      className="h-16 w-auto object-contain"
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center">
                      <MapPin className="h-5 w-5 text-tpBlue mr-2" />
                      <span className="text-gray-700 text-sm">
                        {event.location}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-5 w-5 text-tpBlue mr-2" />
                      <span className="text-gray-700 text-sm">
                        {formatDate(event.start_time)}
                      </span>
                    </div>
                  </div>

                  <Link
                    href={`/arrangementer/${event.id}`}
                    className="w-full py-2 bg-tpBlue text-white font-bold rounded-lg text-center hover:bg-tpBg hover:text-tpBlue transition-colors"
                  >
                    Meld deg på
                  </Link>
                </div>

                {/* Desktop view */}

                <div className="hidden md:flex w-full flex-col bg-white h-2/3 shadow-sm rounded-3xl pt-4">
                  <div className="h-1/4 mt-8 flex flex-row items-center justify-center">
                    <img
                      src={getCompanyLogo(event.company) || " || "}
                      alt="Company Logo"
                      className="h-full object-fill "
                    />
                  </div>

                  <div className="flex flex-row items-center justify-center h-auto mt-8 px-4 py-2 bg-transparent">
                    <span className="font-bold text-tpBlue text-xl text-center leading-tight break-words line-clamp-2">
                      {event.title}
                    </span>
                  </div>

                  <div className="flex flex-col bg-transparent h-3/5 justify-bottom ">
                    <div className="flex flex-row bg-transparent h-1/3 p-5 justify-around  ">
                      <div className="flex flex-row bg-transparent w-1/2 ">
                        <Utensils className="h-5 w-10 text-tpBlue flex-shrink-0" />
                        <span className="text-gray-700">
                          {event.restaurant}
                        </span>
                      </div>

                      <div className="flex flex-row bg-transparent w-1/2 ">
                        <Clock className="h-5 w-10 text-tpBlue flex-shrink-0" />
                        <span className="text-gray-700">
                          {formatTime(event.start_time)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-row justify-center bg-transparent p-5 h-1/3">
                      <div className="flex flex-row bg-transparent w-1/2 ">
                        <MapPin className="h-5 w-10 text-tpBlue flex-shrink-0" />
                        <span className="text-gray-700">{event.location}</span>
                      </div>

                      <div className="flex flex-row bg-transparent w-1/2 ">
                        <Calendar className="h-5 w-10 text-tpBlue flex-shrink-0" />
                        <span className="text-gray-700">
                          {formatDate(event.start_time)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-row justify-center items-center h-1/3 bg-transparent">
                      <Link
                        href={`/arrangementer/${event.id}`}
                        className="flex flex-row hover:bg-tpBg border-sm hover:text-tpBlue bg-tpBlue w-2/3 h-1/2 items-center font-bold justify-center text-white rounded-lg"
                      >
                        Meld deg på
                      </Link>
                    </div>
                  </div>
                </div>
              </CarouselItem>
            ))
          ) : (
            <p>Cant find any events</p>
          )}
        </CarouselContent>

        <div className="hidden md:block">
          <CarouselPrevious />
          <CarouselNext />
        </div>
      </Carousel>
    </section>
  );
};
