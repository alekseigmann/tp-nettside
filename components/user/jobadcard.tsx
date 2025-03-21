import type { Company, JobListing } from "@/app/global";
import Link from "next/link";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Separator } from "../ui/separator";

type jobadcardprops = {
  jobad: JobListing;
  company: Company;
};

const Jobadcard = ({ jobad, company }: jobadcardprops) => {
  // Check if year_level is an array, if not create an empty array
  const yearLevels = Array.isArray(jobad.year_level) ? jobad.year_level : [];

  return (
    <div className="flex flex-row w-full justify-between rounded-lg p-4 m-4">
      <div className="flex flex-col relative w-1/2 p-4 mt-4 ml-10">
        <h2 className="text-xl font-semibold">
          {jobad.header || "Ingen tittel"}
        </h2>
        <Separator className="mb-4 w-8" />
        <div
          className="prose max-w-none"
          dangerouslySetInnerHTML={{ __html: jobad.description || "" }}
        />

        <Separator className="my-4" />

        <h1 className="font-semibold text-lg mb-4">Om bedriften:</h1>
        <p>{company.description || ""}</p>
      </div>

      <div className="flex flex-col relative w-1/4 max-h-fit bg-white rounded-lg shadow-md p-4 mr-10 space-y-6">
        <div className="flex flex-col justify-between px-8">
          {/* <div className="flex flex-row items-center space-x-2">
                        <p>Stilling hos:</p>
                        <h1 className="text-lg font-semibold">{company.company_name}</h1>
                    </div> */}
          <div className="flex w-full justify-center">
            <img
              className="w-28 h-28 my-4"
              src={company.logo_url || ""}
              alt=""
            />
          </div>
        </div>

        <Separator />

        <div className="flex flex-row space-x-2 my-2 mt-4">
          <p className="font-semibold">Frist:</p>
          <p>
            {jobad.deadline
              ? new Date(jobad.deadline).toLocaleDateString("no-NO", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                })
              : "Ingen frist satt"}
          </p>
        </div>
        <div className="flex flex-row space-x-2 my-2">
          <p className="font-semibold">Stillingstype:</p>
          <p>{jobad.position || "Ikke spesifisert"}</p>
        </div>
        <div className="flex flex-row space-x-2 my-2">
          <p className="font-semibold">Sted:</p>
          <p>{jobad.location || "Ikke spesifisert"}</p>
        </div>
        <div className="flex flex-row">
          <p className="font-semibold mb-2">Årstrinn:</p>
          <div className="w-4" />
          <div className="flex flex-row space-x-1">
            <p
              className={`flex rounded-full w-6 h-6 items-center justify-center ${yearLevels.includes(1) ? "bg-tpPink" : "bg-slate-300"}`}
            >
              1
            </p>
            <p
              className={`flex rounded-full w-6 h-6 items-center justify-center ${yearLevels.includes(2) ? "bg-tpPink" : "bg-slate-300"}`}
            >
              2
            </p>
            <p
              className={`flex rounded-full w-6 h-6 items-center justify-center ${yearLevels.includes(3) ? "bg-tpPink" : "bg-slate-300"}`}
            >
              3
            </p>
            <p
              className={`flex rounded-full w-6 h-6 items-center justify-center ${yearLevels.includes(4) ? "bg-tpPink" : "bg-slate-300"}`}
            >
              4
            </p>
            <p
              className={`flex rounded-full w-6 h-6 items-center justify-center ${yearLevels.includes(5) ? "bg-tpPink" : "bg-slate-300"}`}
            >
              5
            </p>
          </div>
        </div>

        <Separator />
        {jobad.search_url && (
          <Link className="flex w-full items-center" href={jobad.search_url}>
            <Button className="w-full">Søk her!</Button>
          </Link>
        )}
      </div>
    </div>
  );
};

export default Jobadcard;
