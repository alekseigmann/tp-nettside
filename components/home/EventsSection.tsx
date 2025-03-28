"use client";

import { Button } from "@/components/ui/button";
import { Utensils, MapPin, Calendar } from "lucide-react";
import type { Event } from "@/app/global";
import Link from "next/link";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { format, parseISO } from "date-fns";
import { nb } from "date-fns/locale";
import EventCardFrontpage from "../home/EventCardFrontpage";

interface EventsSectionProps {
  events: Event[] | undefined;
}

export function EventsSection({ events }: EventsSectionProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Sample company data for demonstration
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

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 bg-red-300">
          {events && events.length > 0
            ? events.slice(0, 4).map((event: Event, index: number) => (
                <Link
                  href={`/arrangementer/${event.id}`}
                  key={event.id}
                  className="relative"
                  onMouseEnter={() => setHoveredIndex(index)}
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  <AnimatePresence>
                    {hoveredIndex === index && (
                      <motion.span
                        className="absolute inset-0 h-full w-full bg-gradient-to-br from-tpBlue/10 to-tpBlue/5 block rounded-lg z-0"
                        layoutId="hoverBackground"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1, transition: { duration: 0.2 } }}
                        exit={{ opacity: 0, transition: { duration: 0.2 } }}
                      />
                    )}
                  </AnimatePresence>

                  <motion.div
                    initial={{ scale: 1 }}
                    animate={{
                      scale: hoveredIndex === index ? 1.02 : 1,
                      transition: { duration: 0.2 },
                    }}
                    className={`bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-gray-100 relative z-10 ${
                      hoveredIndex === index
                        ? "border-tpBlue/50 shadow-lg shadow-tpBlue/20 translate-y-[-5px]"
                        : ""
                    }`}
                  >
                    <div className="p-6 bg-blue-200">
                      <div className="mb-4">
                        <p className="text-sm font-medium text-tpBlue">
                          Bedriftspresentasjon med
                        </p>
                        <div className="flex items-center justify-between">
                          <h3 className="text-xl font-bold text-tpBlue">
                            {companyLogos[String(index + 1)]?.name || "Bedrift"}
                          </h3>
                          <img
                            src={
                              companyLogos[String(index + 1)]?.logo ||
                              "/logoerKA/dnv_trans.png"
                            }
                            alt="Company Logo"
                            className="h-10 object-contain"
                          />
                        </div>
                      </div>

                      <div className="space-y-3 mt-6">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-5 w-5 text-tpBlue flex-shrink-0" />
                          <span className="text-gray-700">
                            {formatDateTime(
                              event["date-posted"],
                              event.start_time
                            )}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <MapPin className="h-5 w-5 text-tpBlue flex-shrink-0" />
                          <span className="text-gray-700">
                            S1, sentralbygget
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <Utensils className="h-5 w-5 text-tpBlue flex-shrink-0" />
                          <span className="text-gray-700">
                            {index === 0 || index === 3
                              ? "Graffi Grill Solsiden"
                              : index === 1
                                ? "Søstrene Karlsen"
                                : "Una Midtbyen"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </Link>
              ))
            : [1, 2, 3, 4].map((item, index) => (
                <div
                  key={index}
                  className="relative"
                  onMouseEnter={() => setHoveredIndex(index + 100)} // Using offset to avoid conflict with real events
                  onMouseLeave={() => setHoveredIndex(null)}
                >
                  <AnimatePresence>
                    {hoveredIndex === index + 100 && (
                      <motion.span
                        className="absolute inset-0 h-full w-full bg-gradient-to-br from-tpBlue/10 to-tpBlue/5 block rounded-lg z-0"
                        layoutId="hoverBackground"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1, transition: { duration: 0.2 } }}
                        exit={{ opacity: 0, transition: { duration: 0.2 } }}
                      />
                    )}
                  </AnimatePresence>

                  <motion.div
                    initial={{ scale: 1 }}
                    animate={{
                      scale: hoveredIndex === index + 100 ? 1.02 : 1,
                      transition: { duration: 0.2 },
                    }}
                    className={`bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden border border-gray-100 relative z-10 ${
                      hoveredIndex === index + 100
                        ? "border-tpBlue/50 shadow-lg shadow-tpBlue/20 translate-y-[-5px]"
                        : ""
                    }`}
                  >
                    {/* <div className="p-6">
                      <div className="mb-4">
                        <p className="text-sm font-medium text-tpBlue">
                          Bedriftspresentasjon med
                        </p>
                        <div className="flex items-center justify-between">
                          <h3 className="text-xl font-bold text-tpBlue">
                            {companyLogos[String(index + 1)]?.name || "Bedrift"}
                          </h3>
                          <img
                            src={
                              companyLogos[String(index + 1)]?.logo ||
                              "/logoerKA/dnv_trans.png"
                            }
                            alt="Company Logo"
                            className="h-10 object-contain"
                          />
                        </div>
                      </div>

                      <div className="space-y-3 mt-6">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-5 w-5 text-tpBlue flex-shrink-0" />
                          <span className="text-gray-700">
                            02.02.2025 kl 16.00
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          <MapPin className="h-5 w-5 text-tpBlue flex-shrink-0" />
                          <span className="text-gray-700">
                            S1, sentralbygget
                          </span>
                        </div>

                        <div className="flex items-center gap-2 ">
                          <Utensils className="h-5 w-5 text-tpBlue flex-shrink-0" />
                          <span className="text-gray-700">
                            {index === 0 || index === 3
                              ? "Graffi Grill Solsiden"
                              : index === 1
                                ? "Søstrene Karlsen"
                                : "Una Midtbyen"}
                          </span>
                        </div>
                      </div>
                    </div> */}
                  </motion.div>
                </div>
              ))}
        </div>

        <div className="text-center mt-10">
          <Link href="/arrangementer">
            <Button
              variant="outline"
              className="border-tpBlue text-tpBlue hover:bg-tpBlue hover:text-white"
            >
              Se alle arrangementer
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
