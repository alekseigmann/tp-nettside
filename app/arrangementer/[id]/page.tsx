import { EventRegistration } from "@/components/EventRegistration";
import TiptapRenderer from "@/components/TiptapRenderer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { trpc } from "@/server/api/trpc/server";
import { getUserData } from "@/utils/auth-helpers";
import { format } from "date-fns";
import { nb } from "date-fns/locale";
import {
  ArrowLeft,
  Building,
  Calendar,
  Clock,
  GraduationCap,
  MapPin,
  Utensils,
  PencilIcon,
  User,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default async function EventPage({
  params,
}: {
  params: { id: string };
}) {
  const eventId = params.id;

  const { isAdmin, user } = await getUserData();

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
                <Button className="flex items-center gap-2 text-white">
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

    // Get pools for this event to display eligibility information
    const pools = await trpc.pools.getByEvent(parseInt(eventId));

    // Get all groups to display group names
    const groups = await trpc.groups.getAll();

    return (
      <div className="min-h-screen bg-white">
        <div className="w-full px-4 pt-8 pb-8 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="mb-6">
              <Link href="/arrangementer">
                <Button
                  variant="ghost"
                  className="flex items-center gap-2 pl-0 hover:pl-2 transition-all text-gray-600 hover:text-tpBlue"
                >
                  <ArrowLeft size={18} />
                  Tilbake til arrangementer
                </Button>
              </Link>
            </div>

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
                <div className="flex flex-wrap gap-2">
                  {event.active && (
                    <Badge className="bg-green-500 hover:bg-green-600">
                      Aktivt
                    </Badge>
                  )}

                  {isAdmin && (
                    <Button variant="tertiary">
                      <PencilIcon className="w-4 h-4" />

                      <Link href={`/arrangementer/${eventId}/rediger`}>
                        Rediger
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
              <div className="lg:col-span-2">
                <div className="prose max-w-none">
                  {event.description ? (
                    <TiptapRenderer content={event.description} />
                  ) : (
                    <p className="text-gray-500 italic">
                      Ingen beskrivelse tilgjengelig
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-6">
                <div className="bg-gray-50 rounded-lg p-6 shadow-sm">
                  <h3 className="text-lg font-semibold mb-4">Detaljer</h3>
                  <div className="space-y-4">
                    {event.start_time && (
                      <div className="flex items-start gap-3">
                        <Calendar className="h-5 w-5 text-tpBlue mt-0.5" />
                        <div>
                          <p className="font-medium">Dato</p>
                          <p className="text-gray-600">
                            {format(
                              new Date(event.start_time),
                              "EEEE d. MMMM yyyy",
                              {
                                locale: nb,
                              }
                            )}
                          </p>
                        </div>
                      </div>
                    )}

                    {event.start_time && (
                      <div className="flex items-start gap-3">
                        <Clock className="h-5 w-5 text-tpBlue mt-0.5" />
                        <div>
                          <p className="font-medium">Tidspunkt</p>
                          <p className="text-gray-600">
                            {format(new Date(event.start_time), "HH:mm")}
                            {event.end_time &&
                              ` - ${format(new Date(event.end_time), "HH:mm")}`}
                          </p>
                        </div>
                      </div>
                    )}

                    {event.location && (
                      <div className="flex items-start gap-3">
                        <MapPin className="h-5 w-5 text-tpBlue mt-0.5" />
                        <div>
                          <p className="font-medium">Sted</p>
                          <p className="text-gray-600">{event.location}</p>
                        </div>
                      </div>
                    )}

                    {event.restaurant && (
                      <div className="flex items-start gap-3">
                        <Utensils className="h-5 w-5 text-tpBlue mt-0.5" />
                        <div>
                          <p className="font-medium">Restaurant</p>
                          <p className="text-gray-600">{event.restaurant}</p>
                        </div>
                      </div>
                    )}

                    {company && (
                      <div className="flex items-start gap-3">
                        <Building className="h-5 w-5 text-tpBlue mt-0.5" />
                        <div>
                          <p className="font-medium">Bedrift</p>
                          <p className="text-gray-600">
                            {company.company_name}
                          </p>
                        </div>
                      </div>
                    )}

                    {responsible && (
                      <div className="flex items-start gap-3">
                        <User className="h-5 w-5 text-tpBlue mt-0.5" />
                        <div>
                          <p className="font-medium">Ansvarlig</p>
                          <p className="text-gray-600">
                            {responsible.firstname} {responsible.surname}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Registration Section */}
                {pools && pools.length > 0 && (
                  <>
                    {/* Eligibility information */}
                    <div className="bg-white border rounded-lg shadow-sm mb-4">
                      <div className="p-4 border-b">
                        <div className="flex items-center gap-2">
                          <GraduationCap className="h-4 w-4 text-tpBlue" />
                          <h3 className="text-lg font-semibold">
                            Hvem kan melde seg på?
                          </h3>
                        </div>
                      </div>
                      <div className="p-4">
                        <div className="flex flex-wrap gap-1 mb-2">
                          {pools.some((pool) => !pool.permission_group) ? (
                            <Badge
                              variant="outline"
                              className="bg-green-50 text-green-700 border-green-200 text-xs"
                            >
                              Alle{" "}
                              <span className="ml-1 text-xs">
                                (
                                {pools.find((p) => !p.permission_group)
                                  ?.capacity || "20"}
                                )
                              </span>
                            </Badge>
                          ) : (
                            pools.map((pool) => {
                              const group = groups?.find(
                                (g) => g.id === pool.permission_group
                              );
                              return (
                                <Badge
                                  key={pool.id}
                                  className="bg-blue-50 text-blue-700 border-blue-200 text-xs"
                                >
                                  {group?.name || "Ukjent gruppe"}
                                  {pool.capacity && (
                                    <span className="ml-1">
                                      ({pool.capacity})
                                    </span>
                                  )}
                                </Badge>
                              );
                            })
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Registration status */}
                    <div className="bg-white border rounded-lg shadow-sm">
                      <div className="p-4 border-b">
                        <h3 className="text-lg font-semibold">Påmelding</h3>
                      </div>
                      <div className="p-4">
                        <div className="flex flex-wrap gap-1 mb-4">
                          {pools.some((pool) => !pool.activation_date) ? (
                            <Badge
                              variant="outline"
                              className="bg-green-50 text-green-700 border-green-200 text-xs"
                            >
                              Åpen: Påmelding er åpen
                            </Badge>
                          ) : (
                            pools
                              .filter((pool) => pool.activation_date)
                              .sort(
                                (a, b) =>
                                  new Date(a.activation_date!).getTime() -
                                  new Date(b.activation_date!).getTime()
                              )
                              .map((pool) => {
                                const activationDate = new Date(
                                  pool.activation_date!
                                );
                                const isActive = activationDate <= new Date();
                                return (
                                  <Badge
                                    key={pool.id}
                                    variant="outline"
                                    className={
                                      isActive
                                        ? "bg-green-50 text-green-700 border-green-200 text-xs"
                                        : "bg-amber-50 text-amber-700 border-amber-200 text-xs"
                                    }
                                  >
                                    {isActive ? "Åpen for" : "Åpner snart for"}
                                    {pool.name ? ` ${pool.name} ` : ": "}
                                    {!isActive &&
                                      format(activationDate, "d. MMM HH:mm", {
                                        locale: nb,
                                      })}
                                  </Badge>
                                );
                              })
                          )}
                        </div>
                        <EventRegistration
                          eventId={parseInt(eventId)}
                          user={user}
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>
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
              <Button className="flex items-center gap-2 text-white">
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
