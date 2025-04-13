"use client";

import type { Company, JobListing } from "@/app/global";
import Link from "next/link";
import { useState } from "react";
import { Button } from "../ui/button";
import { Checkbox } from "../ui/checkbox";
import { Input } from "../ui/input";
import { Plus, Search } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

type jobadsdisplayprops = {
  jobads: JobListing[];
  companies: Company[];
  isAdmin?: boolean;
};

const JobadDisplay = ({ jobads, companies, isAdmin }: jobadsdisplayprops) => {
  const [searchquery, setSearchquery] = useState("");
  const [positiontype, setPositiontype] = useState("");
  const [industrytype, setIndustrytype] = useState("");
  const [years, setYears] = useState<number[]>([]);
  const [checked, setChecked] = useState<boolean[]>([
    false,
    false,
    false,
    false,
    false,
  ]);

  const industry = [
    "Bygg",
    "Energi",
    "Finans",
    "Økonomi",
    "Forsikring",
    "Forskning",
    "Industri",
    "IT",
    "Konsulent",
    "Logistikk",
    "Media",
    "Offentlig",
    "Petroleum",
    "Shipping",
  ];

  const displayedjobads = jobads.filter((jobad) => {
    // Check each filter condition and combine them dynamically
    const matchesPosition = positiontype
      ? jobad.position === positiontype
      : true;

    // Enhanced search query to check multiple fields
    const matchesSearchQuery = searchquery
      ? // Check header
        (jobad.header?.toLowerCase().includes(searchquery.toLowerCase()) ??
          false) ||
        // Check position
        (jobad.position?.toLowerCase().includes(searchquery.toLowerCase()) ??
          false) ||
        // Check location
        (jobad.location?.toLowerCase().includes(searchquery.toLowerCase()) ??
          false) ||
        // Check company name
        companies.some(
          (company) =>
            company.org_number === jobad.company &&
            company.company_name
              .toLowerCase()
              .includes(searchquery.toLowerCase())
        )
      : true;

    const matchesIndustry = industrytype
      ? (jobad.industry?.includes(industrytype) ?? false)
      : true;
    const matchesYear =
      years.length > 0
        ? (jobad.year_level?.some((year: number) => years.includes(year)) ??
          false)
        : true;

    // Only include job ads that match all active filters
    return (
      matchesPosition && matchesSearchQuery && matchesIndustry && matchesYear
    );
  });

  const handleyear = (year: number) => {
    if (years.includes(year)) {
      setYears(years.filter((y) => y !== year));
      const updatedCheckedYears = [...checked];
      updatedCheckedYears[year - 1] = !updatedCheckedYears[year - 1];
      setChecked(updatedCheckedYears);
    } else {
      setYears([...years, year]);
      const updatedCheckedYears = [...checked];
      updatedCheckedYears[year - 1] = !updatedCheckedYears[year - 1];
      setChecked(updatedCheckedYears);
    }
  };

  function resetFilters() {
    setPositiontype("");
    setIndustrytype("");
    setYears([]);
    setSearchquery("");
    setChecked([false, false, false, false, false]);
  }

  return (
    <div className="flex flex-col w-full min-h-screen items-cente">
      <div className=" flex flex-row justify-end w-full p-4 ">
        {isAdmin && (
            <Link href="/jobads/ny">
              <Button className="flex items-center gap-2 bg-tpBlue hover:bg-tpPink">
                <Plus className="h-4 w-4" />
                Ny stillingsannonse
              </Button>
            </Link>
          )}
      </div>
      <div className="flex flex-col items-center sm:flex-row sm:items-start w-full mt-10">
        <div className="flex flex-col w-4/5 sm:w-1/4 sm:ml-8 py-8 px-8 border border-gray-200 rounded-lg bg-white shadow-md space-y-8">
          <div className="flex items-center w-full bg-gray-50 rounded-md border border-gray-200 px-3 py-2">
            <Search className="text-gray-400 mr-2 h-5 w-5" />
            <Input
              onChange={(e) => setSearchquery(e.target.value)}
              value={searchquery}
              placeholder="Søk..."
              className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
            />
          </div>

          <div className="flex flex-col items-center">
            <h1 className="text-lg font-semibold mb-2">Stillingstype</h1>
            <Select onValueChange={setPositiontype}>
              <SelectTrigger className="text-sm lg:text-lg border-gray-200 bg-white hover:bg-gray-50">
                <SelectValue placeholder="Alle stillingstitler">
                  {positiontype || "Velg stillingstype"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={"Fast stilling"}>Fast stilling</SelectItem>
                <SelectItem value={"Deltid"}>Deltid</SelectItem>
                <SelectItem value={"Internship"}>Internship</SelectItem>
                <SelectItem value={"Trainee"}>Trainee</SelectItem>
                <SelectItem value={"Annet"}>Annet</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col items-center">
            <h1 className="text-lg font-semibold mb-2">Årstrinn</h1>
            <div className="flex flex-row sm:flex-col xl:flex-row text-lg xl:space-x-2">
              <div className="flex flex-row items-start space-x-2">
                <div className="flex flex-row items-center justify-center space-x-2">
                  <Checkbox
                    checked={checked[0]}
                    onClick={(e) => handleyear(1)}
                    className="w-6 h-6 sm:w-4 sm:h-4 lg:w-6 lg:h-6 rounded-full"
                  />
                  <p>1.</p>
                </div>
                <div className="flex flex-row items-center justify-center space-x-2">
                  <Checkbox
                    checked={checked[1]}
                    onClick={(e) => handleyear(2)}
                    className="w-6 h-6 sm:w-4 sm:h-4 lg:w-6 lg:h-6 rounded-full"
                  />
                  <p>2.</p>
                </div>
                <div className="flex flex-row items-center justify-center space-x-2">
                  <Checkbox
                    checked={checked[2]}
                    onClick={(e) => handleyear(3)}
                    className="w-6 h-6 sm:w-4 sm:h-4 lg:w-6 lg:h-6 rounded-full"
                  />
                  <p>3.</p>
                </div>
              </div>

              <div className="flex flex-row items-start space-x-2">
                <div className="flex flex-row items-center justify-center space-x-2">
                  <Checkbox
                    checked={checked[3]}
                    onClick={(e) => handleyear(4)}
                    className="w-6 h-6 sm:w-4 sm:h-4 lg:w-6 lg:h-6 rounded-full"
                  />
                  <p>4.</p>
                </div>
                <div className="flex flex-row items-center justify-center space-x-2">
                  <Checkbox
                    checked={checked[4]}
                    onClick={(e) => handleyear(5)}
                    className="w-6 h-6 sm:w-4 sm:h-4 lg:w-6 lg:h-6 rounded-full"
                  />
                  <p>5.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <h1 className="text-lg font-semibold mb-2">Bransje</h1>
            <Select onValueChange={setIndustrytype}>
              <SelectTrigger className="text-sm lg:text-lg">
                <SelectValue placeholder="Alle bransjer">
                  {industrytype || "Velg bransje"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {industry.map((industry) => (
                  <SelectItem key={industry} value={industry}>
                    {industry}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button
            onClick={resetFilters}
            className="hover:bg-tpPink font-semibold"
          >
            Nullstill filtre
          </Button>
        </div>

        <div className="flex flex-col w-4/5 mx-8 space-y-8">
          {displayedjobads.map((jobad) => {
            const formattedDeadline = jobad.deadline
              ? new Date(jobad.deadline).toLocaleDateString("no-NO", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })
              : "Ingen frist";

            const companyurl = companies.find(
              (company) => company.org_number === jobad.company
            )?.logo_url;

            return (
              <Link
                className="flex flex-row w-full border border-gray-300 mt-8 sm:mt-0 rounded-lg md:h-40 sm:h-44 h-52 py-2 px-4 bg-white shadow-md hover:shadow-xl"
                key={jobad.id}
                href={`/jobads/${jobad.id}`}
              >
                <div className="flex flex-col justify-center w-2/5 lg:w-1/5 p-4 bg-white">
                  <img src={companyurl || ""} className="lg:w-32 w-20" alt="" />
                </div>
                <div className="flex flex-col w-4/5 justify-center lg:w-full lg:flex-row ">
                  <div className="flex flex-col w-full lg:w-3/5 justify-center">
                    <p>
                      {jobad.position} | {jobad.location}
                    </p>
                    <h1 className="font-semibold lg:text-xl md:text-lg sm:text-md mb-4">
                      {jobad.header}
                    </h1>
                  </div>
                  <div className="flex flex-col w-full lg:w-1/5 lg:items-center justify-center">
                    <p>Søknadsfrist: {formattedDeadline}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default JobadDisplay;
