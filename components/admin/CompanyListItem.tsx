"use client";

import type { Company, CompanyContactPerson } from "@/app/global";
import Link from "next/link";
import router from "next/router";
import { useEffect } from "react";
import { Textarea } from "../ui/textarea";

type companylistitemprops = {
  company: Company;
  responsible: string;
  currentcontact: CompanyContactPerson;
};

const CompanyListItem = ({
  company,
  responsible,
  currentcontact,
}: companylistitemprops) => {
  return (
    <Link
      className="flex flex-col sm:flex-row lg:flex-row xl:flex-row hover:shadow-xl 2xl:flex-row border-2 rounded-md w-5/6 m-4 shadow-lg bg-white"
      href={`/admin_dashboard/companies/${encodeURIComponent(company.org_number)}`}
    >
      <h1 className="font-semibold w-1/5 text-3xl md:m-8 lg:text-3xl m-4 ">
        {company.company_name}
      </h1>

      <div className="flex flex-col justify-between w-full sm:flex-row sm:ml-10">
        {/* Responsible tp and last comment */}
        <div className="flex flex-col w-2/3 m-4 md:m-8">
          <p className="font-medium text-md md:text-lg lg:text-2xl">
            Ansvarlig:
          </p>
          <p className="text-sm md:text-md lg:text-xl ml-1">{responsible}</p>

          <p className="font-medium text-md md:text-lg lg:text-2xl mt-2">
            Siste kommentar:
          </p>
          <p className="text-sm md:text-md lg:text-xl text-muted-foreground border-2 rounded-md mr-6">
            Møte avtalt neste uke med...
          </p>
        </div>

        {/* Last contact person added and the date */}
        <div className="flex flex-col w-1/3 mr-12 mt-4 m-4 md:mr-16 md:mt-8">
          <p className="font-medium text-md md:text-lg lg:text-2xl">
            Kontaktperson:
          </p>
          <p className="text-sm md:text-md lg:text-xl ml-1">
            {currentcontact.name}
          </p>
          <p className="text-sm md:text-md lg:text-xl ml-1">
            {currentcontact.email}
          </p>
          <p className="text-sm md:text-md lg:text-xl ml-1">
            {currentcontact.phone}
          </p>
        </div>
      </div>
    </Link>
  );
};

export default CompanyListItem;
