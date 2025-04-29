"use client";

import { useEffect, useState } from "react";
import {
  Carousel,
  CarouselApi,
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
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  // console.log("Events in EventCarousel:", events); // Debugging the events prop

  const companyLogos: Record<string, { logo: string; name: string }> = {
    "1": { logo: "/logoerKA/equinor_logo.png", name: "Equinor" },
    "2": { logo: "/logoerKA/dnv_trans.png", name: "DNV" },
    "3": { logo: "/logoerKA/EY_logo_2.png", name: "EY" },
    "4": { logo: "/logoerKA/equinor_logo.png", name: "Equinor" },
  };

  // Function to format date and time
  // const formatDateTime = (
  //   dateString: string | null,
  //   timeString: string | null
  // ) => {
  //   if (!dateString) return "02.02.2025 kl 16.00";

  //   try {
  //     // For the image example, we'll use a fixed format
  //     return `${format(parseISO(dateString), "dd.MM.yyyy", { locale: nb })} kl ${timeString || "16.00"}`;
  //   } catch (error) {
  //     return "02.02.2025 kl 16.00";
  //   }
  // };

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

  function getCompanyName(companyId: number | null) {
    if (!companyId) return "Unknown Company";
    const company = companies.find(
      (c) => c.id === companyId || c.org_number === companyId
    );
    return company?.company_name || "Unknown Company";
  }

  function getCompanyLogo(companyId: number | null) {
    if (!companyId) return null;
    const company = companies.find(
      (c) => c.id === companyId || c.org_number === companyId
    );
    return company?.logo_url || null;
  }

  console.log(companies.length);

  return (
    <section className="container w-full h-80 ">
      <Carousel>
        <CarouselContent>
          {events && events.length > 0 ? (
            events.map((event: Event, index: number) => (
              <CarouselItem
                key={index}
                className="basis-full md:basis-1/2 lg:basis-1/3"
              >
                {/* Mobile view */}

                <div className="md:hidden h-full flex flex-row bg-white shadow-sm rounded-3xl pt-4 px-2 pb-2 ">
                  <div className="flex flex-col w-1/3 p-2 h-full items-center justify-center">
                    <img
                      src={getCompanyLogo(event.company) || " || "}
                      alt="Company Logo"
                      className="object-fill "
                    />
                  </div>

                  <div className="w-2/3 flex flex-col ">
                    <div className="flex flex-row h-1/2 items-center justify-center ">
                      <div className="flex flex-row w-1/2 items-center">
                        <MapPin className="h-5 w-10 text-tpBlue flex-shrink-0" />
                        <span className="text-gray-700">{event.location}</span>
                      </div>

                      <div className="flex flex-row w-1/2 items-center">
                        <Calendar className="h-5 w-10 text-tpBlue flex-shrink-0" />
                        <span className="text-gray-700">
                          {formatDate(event.start_time)}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col h-1/2 items-left justify-center ">
                      <Link
                        href={"arrangement"}
                        className="flex flex-row hover:bg-tpBg border-sm hover:text-tpBlue bg-tpBlue w-full h-1/2 items-center font-bold justify-center text-white rounded-lg"
                      >
                        Meld deg på
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Desktop view */}

                <div className="hidden md:flex flex flex-col bg-white h-80 shadow-sm rounded-3xl pt-4">
                  <div className="h-1/5 flex flex-row items-center justify-center">
                    <img
                      src={getCompanyLogo(event.company) || " || "}
                      alt="Company Logo"
                      className="h-full object-fill "
                    />
                  </div>

                  <div className="flex flex-row items-center h-1/5 justify-center bg-transparent font-bold text-tpBlue text-2xl">
                    {event.title}
                  </div>

                  <div className="flex flex-col bg-transparent h-3/5 justify-bottom ">
                    <div className="flex flex-row bg-transparent h-1/3 p-5 justify-around  ">
                      <div className="flex flex-row bg-transparent w-1/2 ">
                        <Utensils className="h-5 w-10 text-tpBlue flex-shrink-0" />
                        <span className="text-gray-700">
                          {/* {event.restaurant} */}
                          Restaurant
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

                    <div className="flex flex-row justify-center items-center bg-transparent h-1/3 bg-transparent">
                      <Link
                        href={"arrangement/"}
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
