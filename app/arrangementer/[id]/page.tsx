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
import { RegistrationTable } from "@/components/admin/RegistrationTable";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AttendanceBox } from "@/components/admin/AttendanceBox";

export default async function EventPage({
  params,
}: {
  params: { id: string };
}) {
  const eventId = params.id;

  const { isAdmin, user } = await getUserData();

  try {
    const event = await trpc.events.getOne(Number(eventId));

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
    const { pools } = event;

    const isOpenEvent =
      event.total_capacity !== null && event.total_capacity > 0;
    const registrationCount = isOpenEvent
      ? await trpc.registrations.getRegistrationCountByEvent(Number(eventId))
      : 0;

    return (
      <div className="min-h-screen">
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
                    <Button variant="tertiary" asChild>
                      <Link
                        href={`/arrangementer/${eventId}/rediger`}
                        className="flex items-center gap-2"
                      >
                        Rediger
                        <PencilIcon className="w-4 h-4" />
                      </Link>
                    </Button>
                  )}

                  {isAdmin && (
                    <Button variant="tertiary">
                      <Link href={`/arrangementer/${eventId}/statistics`}>
                        Statistikk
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

                {/* Admin Registration Table */}
                {isAdmin && (
                  <div className="mt-12 bg-white p-4 rounded-lg shadow-sm">
                    <h2 className="text-2xl font-bold mb-6 text-tpBlue">
                      Påmeldinger
                    </h2>
                    <RegistrationTable eventId={Number.parseInt(eventId)} />
                  </div>
                )}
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
                {(isOpenEvent || (pools && pools.length > 0)) && (
                  <div className="space-y-6">
                    {/* Eligibility information */}
                    {isOpenEvent ? (
                      <div className="bg-white border rounded-lg shadow-sm">
                        <div className="p-4 border-b">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-tpBlue" />
                            <h3 className="text-lg font-semibold">
                              Åpent for alle
                            </h3>
                          </div>
                        </div>
                        <div className="p-4 space-y-2">
                          <p className="font-medium">Kapasitet</p>
                          <p className="text-gray-600">
                            {registrationCount} / {event.total_capacity} plasser
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-white border rounded-lg shadow-sm">
                        <div className="p-4 border-b">
                          <div className="flex items-center gap-2">
                            <GraduationCap className="h-4 w-4 text-tpBlue" />
                            <h3 className="text-lg font-semibold">
                              Hvem kan melde seg på?
                            </h3>
                          </div>
                        </div>
                        <div className="p-4">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Påmeldingsgruppe</TableHead>

                                <TableHead>Kvalifiserte grupper</TableHead>
                                <TableHead className="text-right">
                                  Plasser
                                </TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {pools.map(
                                (pool: {
                                  id: string;
                                  name: string | null;
                                  capacity: number | null;
                                  PoolPermission: {
                                    Group: { name: string } | null;
                                    year_restriction: number;
                                  }[];
                                }) => {
                                  const permissionsByGroup =
                                    pool.PoolPermission.reduce(
                                      (
                                        acc: Record<string, number[]>,
                                        p: {
                                          Group: { name: string } | null;
                                          year_restriction: number;
                                        }
                                      ) => {
                                        if (!p.Group) return acc;
                                        const groupName = p.Group.name;
                                        if (!acc[groupName]) {
                                          acc[groupName] = [];
                                        }
                                        acc[groupName].push(p.year_restriction);
                                        return acc;
                                      },
                                      {} as Record<string, number[]>
                                    );

                                  const permissionsText =
                                    Object.entries(permissionsByGroup)
                                      .map(([groupName, years]) => {
                                        const yearText =
                                          years.length > 0
                                            ? `${years.sort().join(", ")}. år`
                                            : "";
                                        return `${groupName} (${yearText})`;
                                      })
                                      .join("; ") || "Alle";

                                  return (
                                    <TableRow key={pool.id}>
                                      <TableCell className="font-medium">
                                        {pool.name || "Standard"}
                                      </TableCell>
                                      <TableCell>{permissionsText}</TableCell>
                                      <TableCell className="text-right">
                                        {pool.capacity}
                                      </TableCell>
                                    </TableRow>
                                  );
                                }
                              )}
                            </TableBody>
                          </Table>
                        </div>
                      </div>
                    )}

                    {/* Registration status and button */}
                    <div className="bg-white border rounded-lg shadow-sm">
                      <div className="p-4 border-b">
                        <h3 className="text-lg font-semibold">Påmelding</h3>
                      </div>
                      <div className="p-4">
                        <div className="flex flex-wrap gap-1 mb-4">
                          {isOpenEvent ? (
                            <Badge
                              variant="outline"
                              className="bg-green-50 text-green-700 border-green-200 text-xs"
                            >
                              Åpen for alle
                            </Badge>
                          ) : pools.some(
                              (pool: { activation_date: string | null }) =>
                                !pool.activation_date
                            ) ? (
                            <Badge
                              variant="outline"
                              className="bg-green-50 text-green-700 border-green-200 text-xs"
                            >
                              Påmelding er åpen
                            </Badge>
                          ) : (
                            pools
                              .filter(
                                (pool: { activation_date: string | null }) =>
                                  pool.activation_date
                              )
                              .sort(
                                (
                                  a: { activation_date: string | null },
                                  b: { activation_date: string | null }
                                ) =>
                                  new Date(a.activation_date!).getTime() -
                                  new Date(b.activation_date!).getTime()
                              )
                              .map(
                                (pool: {
                                  id: string;
                                  activation_date: string | null;
                                  name: string | null;
                                }) => {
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
                                      {isActive
                                        ? "Åpen for"
                                        : "Åpner snart for"}{" "}
                                      {pool.name || "påmelding"}
                                      {!isActive &&
                                        ` (${format(
                                          activationDate,
                                          "d. MMM HH:mm",
                                          {
                                            locale: nb,
                                          }
                                        )})`}
                                    </Badge>
                                  );
                                }
                              )
                          )}
                        </div>
                        <EventRegistration event={event} user={user} />
                      </div>
                    </div>
                    {isAdmin && (
                      <AttendanceBox
                        eventId={Number(eventId)}
                        eventTitle={event.title}
                        companyName={company?.company_name}
                      />
                    )}
                  </div>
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
