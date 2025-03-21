import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Briefcase,
  Building,
  Calendar,
  CalendarDays,
  ArrowRight,
} from "lucide-react";
import type { JobListing, Company } from "@/app/global";

interface JobListingsSectionProps {
  jobads: JobListing[] | undefined;
  filteredCompanies: Company[] | undefined;
}

export function JobListingsSection({
  jobads,
  filteredCompanies,
}: JobListingsSectionProps) {
  return (
    <section className="py-16 md:py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Job Listings */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-tpBlue flex items-center gap-2">
                <Briefcase className="h-6 w-6" />
                Stillingsannonser
              </CardTitle>
              <CardDescription>
                Aktuelle stillinger fra våre samarbeidspartnere
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {jobads && jobads.length > 0
                ? jobads.slice(0, 3).map((job: JobListing, index: number) => {
                    const company = filteredCompanies?.find(
                      (c: Company) => c.org_number === job.company
                    );
                    return (
                      <div
                        key={job.id}
                        className="flex items-center p-4 rounded-lg border hover:bg-tpBg transition-colors"
                      >
                        <div className="w-16 flex-shrink-0">
                          <img
                            src="../logoerKA/dnv_trans.png"
                            alt={company?.company_name || "Company Logo"}
                            className="w-full object-contain"
                          />
                        </div>
                        <div className="ml-4 flex-grow">
                          <h3 className="font-semibold">
                            {job.header ||
                              (index === 0 ? "Internship Summer 2025" : "CEO")}
                          </h3>
                          <p className="text-sm text-gray-500 flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            Søknadsfrist: {job.deadline || "11.11.2024"}
                          </p>
                        </div>
                        <ArrowRight className="h-5 w-5 text-tpBlue" />
                      </div>
                    );
                  })
                : [1, 2, 3].map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center p-4 rounded-lg border hover:bg-tpBg transition-colors"
                    >
                      <div className="w-16 flex-shrink-0">
                        <img
                          src="../logoerKA/dnv_trans.png"
                          alt="Company Logo"
                          className="w-full object-contain"
                        />
                      </div>
                      <div className="ml-4 flex-grow">
                        <h3 className="font-semibold">
                          {index === 0 ? "Internship Summer 2025" : "CEO"}
                        </h3>
                        <p className="text-sm text-gray-500 flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          Søknadsfrist: 11.11.2024
                        </p>
                      </div>
                      <ArrowRight className="h-5 w-5 text-tpBlue" />
                    </div>
                  ))}
            </CardContent>
            <CardFooter>
              <Button
                variant="outline"
                className="w-full border-tpBlue text-tpBlue hover:bg-tpBlue hover:text-white"
              >
                Se alle stillinger
              </Button>
            </CardFooter>
          </Card>

          {/* Weekly Featured Company */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl font-bold text-tpBlue flex items-center gap-2">
                <Building className="h-6 w-6" />
                Ukens Bedrift
              </CardTitle>
              <CardDescription>
                Bli kjent med våre samarbeidspartnere
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center p-4 rounded-lg border bg-white">
                <div className="w-16 flex-shrink-0">
                  <img
                    src="../logoerKA/equinor_logo.png"
                    alt="Equinor Logo"
                    className="w-full object-contain"
                  />
                </div>
                <div className="ml-4">
                  <h3 className="font-semibold">Equinor</h3>
                  <p className="text-sm text-gray-500 flex items-center gap-1">
                    <CalendarDays className="h-3 w-3" />
                    Uke 15
                  </p>
                </div>
              </div>

              <div>
                <p className="text-gray-700">
                  Equinor er et bredt energiselskap med mer enn 21.000 ansatte.
                  Hovedkontoret ligger i Stavanger, og selskapet har virksomhet
                  i over 30 land.
                </p>
                <div className="mt-4">
                  <Button
                    variant="outline"
                    className="w-full border-tpBlue text-tpBlue hover:bg-tpBlue hover:text-white"
                  >
                    Les mer om Equinor
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
