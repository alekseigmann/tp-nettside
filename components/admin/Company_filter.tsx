"use client";

import type { Company, CompanyContactPerson, TPMember } from "@/app/global";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import CompanyListItem from "./CompanyListItem";
import { Search, RotateCcw } from "lucide-react";

type companylistitemprops = {
  companies: Company[];
  tpmembers: TPMember[];
  contacts: CompanyContactPerson[];
};

const CompanyFilter = ({
  companies,
  tpmembers,
  contacts,
}: companylistitemprops) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedResponsible, setSelectedResponsible] = useState("");

  const filteredcompanies = companies.filter((company) => {
    // Enhanced search to check multiple fields
    const matchesSearchTerm = searchTerm
      ? // Check company name
        company.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        // Check responsible person's name
        tpmembers.some(
          (member) =>
            member.id === company.responsible &&
            member.name?.toLowerCase().includes(searchTerm.toLowerCase())
        )
      : true;

    // Check if responsible filter matches
    const matchesResponsible =
      selectedResponsible === "alle" ||
      selectedResponsible === "" ||
      company.responsible === selectedResponsible;

    return matchesSearchTerm && matchesResponsible;
  });

  const resetFilters = () => {
    setSearchTerm("");
    setSelectedResponsible("");
  };

  return (
    <div className="flex flex-col min-h-screen items-center">
      <h1 className="flex flex-row w-full items-center justify-center text-3xl md:text-4xl lg:text-5xl font-semi m-10">
        Bedrifter
      </h1>

      <div className="flex flex-row w-2/3 justify-between items-center">
        <div className="flex items-center">
          <div className="flex items-center w-[400px] bg-white rounded-md border border-gray-200 px-3">
            <Search className="text-gray-400 mr-2 h-5 w-5" />
            <Input
              className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 h-10"
              placeholder="Søk bedrift..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {(searchTerm || selectedResponsible) && (
            <Button
              variant="outline"
              className="ml-2 bg-white border-gray-200 hover:bg-gray-50"
              onClick={resetFilters}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          )}
        </div>

        <div className="flex items-center gap-4">
          <Select onValueChange={setSelectedResponsible}>
            <SelectTrigger className="w-[200px] border-gray-200 bg-white hover:bg-gray-50">
              <SelectValue placeholder="Ansvarlig" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem key={"alle"} value={"alle"}>
                Alle
              </SelectItem>
              {tpmembers.map((member) => (
                <SelectItem key={member.id} value={member.id}>
                  {member.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Link href={"newcompany"}>
            <Button>Legg til ny bedrift +</Button>
          </Link>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center w-full mt-10">
        {filteredcompanies.map((company, key) => (
          <CompanyListItem
            key={key}
            company={company}
            responsible={
              tpmembers.find((member) => member.id === company.responsible)
                ?.name ?? ""
            }
            currentcontact={
              contacts.find(
                (e) => e.company === company.org_number && e.iscurrent === true
              ) || {
                company: null,
                created_at: "",
                email: null,
                id: 0,
                iscurrent: null,
                name: null,
                phone: null,
              }
            }
          />
        ))}
      </div>
    </div>
  );
};

export default CompanyFilter;
