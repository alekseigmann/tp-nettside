import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Utensils, Clock, MapPin, Calendar } from "lucide-react";
import type { Event } from "@/app/global";

interface EventsSectionProps {
  events: Event[] | undefined;
}

export function EventsSection({ events }: EventsSectionProps) {
  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-tpBlue mb-4">
            Kommende arrangementer
          </h2>
          <p className="text-gray-700 max-w-2xl mx-auto">
            Delta på våre arrangementer for å møte potensielle arbeidsgivere og
            utvide ditt nettverk.
          </p>
        </div>

        <Carousel className="w-full">
          <CarouselContent>
            {events && events.length > 0
              ? events.slice(0, 4).map((event: Event, index: number) => (
                  <CarouselItem
                    key={event.id}
                    className="md:basis-1/2 lg:basis-1/3"
                  >
                    <Card className="h-full">
                      <CardHeader className="pb-2">
                        <div className="flex justify-center mb-2">
                          <img
                            src="../logoerKA/dnv_trans.png"
                            alt="Company Logo"
                            className="h-12 object-contain"
                          />
                        </div>
                        <CardTitle className="text-center text-tpBlue">
                          {event.title ||
                            ["Mandag", "Tirsdag", "Onsdag", "Torsdag"][
                              index % 4
                            ]}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-2">
                          <div className="flex items-center gap-2 text-sm">
                            <Utensils className="h-4 w-4 text-tpBlue" />
                            <span>{"Fire fine"}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Clock className="h-4 w-4 text-tpBlue" />
                            <span>{event.start_time || "17:30"}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <MapPin className="h-4 w-4 text-tpBlue" />
                            <span>
                              {event.location ||
                                ["S7", "R1", "R2", "S6"][index % 4]}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Calendar className="h-4 w-4 text-tpBlue" />
                            <span>{event["date-posted"] || "10.11.2024"}</span>
                          </div>
                        </div>
                      </CardContent>
                      <CardFooter>
                        <Button className="w-full bg-tpBlue hover:bg-tpBlue/90">
                          Meld deg på
                        </Button>
                      </CardFooter>
                    </Card>
                  </CarouselItem>
                ))
              : [1, 2, 3, 4].map((item, index) => (
                  <CarouselItem
                    key={index}
                    className="md:basis-1/2 lg:basis-1/3"
                  >
                    <Card className="h-full">
                      <CardHeader className="pb-2">
                        <div className="flex justify-center mb-2">
                          <img
                            src="../logoerKA/dnv_trans.png"
                            alt="Company Logo"
                            className="h-12 object-contain"
                          />
                        </div>
                        <CardTitle className="text-center text-tpBlue">
                          {
                            ["Mandag", "Tirsdag", "Onsdag", "Torsdag"][
                              index % 4
                            ]
                          }
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-2">
                          <div className="flex items-center gap-2 text-sm">
                            <Utensils className="h-4 w-4 text-tpBlue" />
                            <span>Fire fine</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Clock className="h-4 w-4 text-tpBlue" />
                            <span>17:30</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <MapPin className="h-4 w-4 text-tpBlue" />
                            <span>{["S7", "R1", "R2", "S6"][index % 4]}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Calendar className="h-4 w-4 text-tpBlue" />
                            <span>10.11.2024</span>
                          </div>
                        </div>
                      </CardContent>
                      <CardFooter>
                        <Button className="w-full bg-tpBlue hover:bg-tpBlue/90">
                          Meld deg på
                        </Button>
                      </CardFooter>
                    </Card>
                  </CarouselItem>
                ))}
          </CarouselContent>
          <div className="flex justify-center mt-8">
            <CarouselPrevious className="mr-2 static translate-y-0" />
            <CarouselNext className="ml-2 static translate-y-0" />
          </div>
        </Carousel>
      </div>
    </section>
  );
}
