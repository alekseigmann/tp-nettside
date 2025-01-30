"use client";

import { SupportCase } from "@/app/global";
import { createClient } from "@/utils/supabase/client";
import { useState } from "react";
import SupportFilter from "./SupportFilter";
import SupportTable from "./SupportTable";

type SupportTableProps = {
  initialCases: SupportCase[];
};

export default function SupportWrapper({ initialCases }: SupportTableProps) {
  const supabase = createClient();
  const [cases, setCases] = useState(initialCases || []);
  const [filteredCases, setFilteredCases] = useState(initialCases || []);

  const showAllCases = () => setFilteredCases(cases);
  const showUnsolvedCases = () =>
    setFilteredCases(cases.filter((c) => c.status === false));
  const showSolved = () =>
    setFilteredCases(cases.filter((c) => c.status === true));

  const deleteSolvedCases = async () => {
    const solvedCases = cases.filter((c) => c.status == true);
    if (solvedCases.length === 0) return alert("Ingen løste saker å slette");

    const { error } = await supabase
      .from("support_cases")
      .delete()
      .in(
        "id",
        solvedCases.map((c) => c.id),
      );

    if (!error) {
      const updatedCases = cases.filter((c) => c.status !== true);
      setCases(updatedCases);
      setFilteredCases(updatedCases);
    }
  };

  return (
    <div className="min-h-screen">
      <SupportFilter
        showAll={showAllCases}
        showUnsolved={showUnsolvedCases}
        showSolved={showSolved}
        deleteSolved={deleteSolvedCases}
      />
      <SupportTable filteredCases={filteredCases} />
    </div>
  );
}
