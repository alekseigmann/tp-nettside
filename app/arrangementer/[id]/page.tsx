import { trpc } from "@/server/api/trpc/server";
import { format } from "date-fns";
import { nb } from "date-fns/locale";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Building,
  User,
  CalendarCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import TiptapRenderer from "@/components/TiptapRenderer";

export default async function EventPage({
  params,
}: {
  params: { id: string };
}) {
  const eventId = params.id;

  try {
    const event = await trpc.events.getOne(eventId);

    if (!event) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-white pt-16">
          <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold text-center mb-2">
              Arrangement ikke funnet
            </h2>
            <p className="text-center text-gray-600 mb-6">
              Vi kunne ikke finne arrangementet du leter etter
            </p>
            <div className="flex justify-center">
              <Link href="/arrangementer">
                <Button className="flex items-center gap-2">
                  <ArrowLeft size={16} />
                  Tilbake til arrangementer
                </Button>
              </Link>
            </div>
          </div>
        </div>
      );
    }

    // Access the related data
    const company = event.Company;
    const responsible = event.Student;

    // Log company data for debugging
    console.log("Company data:", company);

    return (
      <div className="min-h-screen bg-white">
        {event.active && (
          <div className="bg-green-500 text-white text-center py-1.5 text-sm font-medium sticky top-0 z-10">
            Aktivt arrangement
          </div>
        )}

        <div className="w-full px-4 pt-20 pb-8 sm:px-6 lg:px-8">
          <div className="mb-6">
            <Link href="/arrangementer">
              <Button
                variant="ghost"
                className="flex items-center gap-2 pl-0 hover:pl-2 transition-all"
              >
                <ArrowLeft size={18} />
                Tilbake til arrangementer
              </Button>
            </Link>
          </div>

          <div className="max-w-7xl mx-auto">
            <header className="mb-8 pb-4 border-b">
              <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                <div className="flex items-center gap-4">
                  {company?.logo_url && (
                    <div className="relative h-16 w-16 rounded-md overflow-hidden bg-white">
                      <Image
                        src={company.logo_url}
                        alt={company.company_name || "Company logo"}
                        fill
                        className="object-contain"
                      />
                    </div>
                  )}
                  <div>
                    <h1 className="text-3xl font-bold text-tpBlue">
                      {event.title || "Arrangement"}
                    </h1>
                    {company && (
                      <p className="text-lg text-gray-600 mt-1">
                        {company.company_name}
                      </p>
                    )}
                  </div>
                </div>

                {event.start_time && (
                  <Badge className="text-md py-1.5 px-3 bg-tpBlue/10 text-tpBlue hover:bg-tpBlue/20 border-0 self-start">
                    <Calendar className="h-4 w-4 mr-1" />
                    {format(new Date(event.start_time), "d. MMMM yyyy", {
                      locale: nb,
                    })}
                  </Badge>
                )}
              </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
              <div className="lg:col-span-2">
                {event.description && (
                  <div className="prose max-w-none">
                    <h3 className="text-xl font-medium mb-4 text-tpBlue">
                      Beskrivelse
                    </h3>
                    <TiptapRenderer
                      content={event.description}
                      className="text-gray-700"
                    />
                  </div>
                )}
              </div>

              <div className="bg-gray-50 p-6 rounded-lg h-fit">
                <h3 className="text-lg font-medium mb-4 text-tpBlue">
                  Detaljer
                </h3>

                <div className="space-y-4">
                  {event.start_time && (
                    <div className="flex items-start gap-3">
                      <div className="bg-white p-2 rounded-full">
                        <Clock className="h-5 w-5 text-tpBlue" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-700">Tidspunkt</p>
                        <p className="text-gray-600">
                          {format(new Date(event.start_time), "'kl.' HH:mm", {
                            locale: nb,
                          })}
                          {event.end_time && (
                            <>
                              {" "}
                              -{" "}
                              {format(new Date(event.end_time), "HH:mm", {
                                locale: nb,
                              })}
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                  )}

                  {event.location && (
                    <div className="flex items-start gap-3">
                      <div className="bg-white p-2 rounded-full">
                        <MapPin className="h-5 w-5 text-tpBlue" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-700">Sted</p>
                        <p className="text-gray-600">{event.location}</p>
                      </div>
                    </div>
                  )}

                  {company && (
                    <div className="flex items-start gap-3">
                      <div className="bg-white p-2 rounded-full">
                        <Building className="h-5 w-5 text-tpBlue" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-700">Bedrift</p>
                        <p className="text-gray-600">{company.company_name}</p>
                      </div>
                    </div>
                  )}

                  {responsible && (
                    <div className="flex items-start gap-3">
                      <div className="bg-white p-2 rounded-full">
                        <User className="h-5 w-5 text-tpBlue" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-700">Ansvarlig</p>
                        <p className="text-gray-600">
                          {responsible.firstname} {responsible.surname}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <Separator className="mb-8" />

            <div className="flex justify-center md:justify-start mb-12">
              <Button
                size="lg"
                className="bg-tpBlue hover:bg-tpPink text-white gap-2"
              >
                <CalendarCheck className="h-5 w-5" />
                Meld deg på arrangementet
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error("Error rendering event page:", error);
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white pt-16">
        <div className="w-full max-w-md p-6 bg-white rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold text-center mb-2">
            Noe gikk galt
          </h2>
          <p className="text-center text-gray-600 mb-6">
            Det oppstod en feil ved lasting av arrangementet. Vennligst prøv
            igjen senere.
          </p>
          <div className="flex justify-center">
            <Link href="/arrangementer">
              <Button className="flex items-center gap-2">
                <ArrowLeft size={16} />
                Tilbake til arrangementer
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }
}
