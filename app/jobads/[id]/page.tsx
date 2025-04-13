"use server";

import { trpc } from "@/server/api/trpc/server";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CalendarIcon,
  MapPinIcon,
  BriefcaseIcon,
  GraduationCapIcon,
  ArrowLeft,
  PencilIcon,
  Trash2Icon,
} from "lucide-react";
import Link from "next/link";
import TiptapRenderer from "@/components/TiptapRenderer";
import { getUserData } from "@/utils/auth-helpers";

export default async function JobadDetails({
  params,
}: {
  params: { id: string };
}) {
  const { isAdmin } = await getUserData();
  
  try {
    const jobId = params.id;
    const job = await trpc.jobs.getOne(jobId);


    if (!job) {
      return (
        <div className="container mx-auto py-16 px-4 text-center">
          <h2 className="text-2xl font-bold mb-4">
            Stillingsannonse ikke funnet
          </h2>
          <p className="mb-8">
            Vi kunne ikke finne stillingsannonsen du leter etter.
          </p>
          <Link href="/jobads">
            <Button className="flex items-center gap-2 text-white">
              <ArrowLeft size={16} />
              Se alle stillinger
            </Button>
          </Link>
        </div>
      );
    }

    // Fetch company data
    const company = job.company
      ? await trpc.companies.getOne(job.company)
      : null;

    if (!company) {
      return (
        <div className="container mx-auto py-16 px-4 text-center">
          <h2 className="text-2xl font-bold mb-4">
            Bedriftsinformasjon ikke funnet
          </h2>
          <p className="mb-8">
            Vi kunne ikke finne bedriftsinformasjonen for denne
            stillingsannonsen.
          </p>
          <Link href="/jobads">
            <Button className="flex items-center gap-2 text-white">
              <ArrowLeft size={16} />
              Se alle stillinger
            </Button>
          </Link>
        </div>
      );
    }

    return (
      <div className="container mx-auto py-8 px-4">
        <div className="mb-6">
          <Link href="/jobads">
            <Button
              variant="ghost"
              className="flex items-center gap-2 pl-0 hover:pl-2 transition-all text-gray-600 hover:text-tpBlue"
            >
              <ArrowLeft size={18} />
              Tilbake til stillinger
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-8">
            <div>
              <h1 className="text-3xl font-bold mb-2">{job.header}</h1>
              <div className="flex items-center text-muted-foreground mb-6">
                <span className="font-medium">{company.company_name}</span>
                {isAdmin && (
                  <div className="ml-auto flex gap-2">
                    <Button variant="tertiary" asChild>
                      <Link href={`/jobads/${jobId}/rediger`} className="flex items-center gap-2">
                        <PencilIcon className="w-4 h-4" />
                        Rediger
                      </Link>
                    </Button>
                    <Button variant="destructive" className="flex items-center gap-2">
                      <Trash2Icon className="w-4 h-4" />
                      Slett
                    </Button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2 mb-6">
                {job.position && (
                  <Badge
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    <BriefcaseIcon className="h-3 w-3" />
                    {job.position}
                  </Badge>
                )}
                {job.location && (
                  <Badge
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    <MapPinIcon className="h-3 w-3" />
                    {job.location}
                  </Badge>
                )}
                {job.deadline && (
                  <Badge
                    variant="secondary"
                    className="flex items-center gap-1"
                  >
                    <CalendarIcon className="h-3 w-3" />
                    Frist:{" "}
                    {new Date(job.deadline).toLocaleDateString("no-NO", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })}
                  </Badge>
                )}
              </div>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Stillingsbeskrivelse</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose max-w-none">
                  <TiptapRenderer content={job.description || ""} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Om {company.company_name}</CardTitle>
              </CardHeader>
              <CardContent>
                <p>{company.description}</p>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div>
            <Card className="sticky top-24">
              <CardHeader className="text-center">
                <div className="flex justify-center mb-4">
                  {company.logo_url && (
                    <img
                      src={company.logo_url}
                      alt={`${company.company_name} logo`}
                      className="h-24 w-auto object-contain"
                    />
                  )}
                </div>
                <CardTitle>{company.company_name}</CardTitle>
              </CardHeader>

              <CardContent className="space-y-6">
                <div>
                  <h3 className="font-medium mb-2 flex items-center gap-2">
                    <GraduationCapIcon className="h-4 w-4" />
                    Årstrinn
                  </h3>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map((year) => (
                      <Badge
                        key={year}
                        variant={
                          job.year_level && job.year_level.includes(year)
                            ? "default"
                            : "outline"
                        }
                        className="h-8 w-8 rounded-full flex items-center justify-center"
                      >
                        {year}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  {job.deadline && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Frist:</span>
                      <span className="font-medium">
                        {new Date(job.deadline).toLocaleDateString("no-NO", {
                          day: "2-digit",
                          month: "2-digit",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                  )}
                  {job.position && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Stillingstype:
                      </span>
                      <span className="font-medium">{job.position}</span>
                    </div>
                  )}
                  {job.location && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Sted:</span>
                      <span className="font-medium">{job.location}</span>
                    </div>
                  )}
                </div>
              </CardContent>

              <CardFooter>
                {job.search_url ? (
                  <Link href={job.search_url} className="w-full">
                    <Button className="w-full" size="lg">
                      Søk her!
                    </Button>
                  </Link>
                ) : (
                  <Button className="w-full" size="lg" disabled>
                    Søk her!
                  </Button>
                )}
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error("Error rendering job ad page:", error);
    return (
      <div className="container mx-auto py-16 px-4 text-center">
        <h2 className="text-2xl font-bold mb-4">Noe gikk galt</h2>
        <p className="mb-8">
          Det oppstod en feil ved lasting av stillingsannonsen. Vennligst prøv
          igjen senere.
        </p>
        <Link href="/jobads">
          <Button className="flex items-center gap-2 text-white">
            <ArrowLeft size={16} />
            Se alle stillinger
          </Button>
        </Link>
      </div>
    );
  }
}
