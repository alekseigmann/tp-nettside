"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import type { InternalRoleMember } from "@/app/global";
import CoworkerContainer from "./coworkerContainer";

type FilterKey =
  | "Alle"
  | "Styret"
  | "IT"
  | "Næringsliv"
  | "Planlegging"
  | "Økonomi"
  | "Prosjekt"
  | "Markedsføring";

type StudentRelation = {
  id: string;
  firstname: string | null;
  surname: string | null;
  email: string | null;
  profile_image_url: string | null;
};

type InternalRoleRow = {
  student_id: string;
  role: string | null;
  board: boolean | null;
  phone_number: string | null;
  tp_mail: string | null;
  Student: StudentRelation | StudentRelation[] | null;
};

const BUTTONS: FilterKey[] = [
  "Alle",
  "Styret",
  "IT",
  "Næringsliv",
  "Planlegging",
  "Økonomi",
  "Prosjekt",
  "Markedsføring",
];

// Include both specialist and manager titles for each subgroup to cover naming variations.
const ROLE_GROUPS: Record<Exclude<FilterKey, "Alle" | "Styret">, string[]> = {
  IT: ["IT", "IT-sjef"],
  Næringsliv: ["Bedrift", "Næringslivssjef"],
  Planlegging: ["Bedrift", "Bedriftsjef"],
  Økonomi: ["Økonomi", "Økonomiansvarlig"],
  Prosjekt: ["Prosjekt", "Prosjektsjef"],
  Markedsføring: ["MF", "Markedsføringssjef"],
};

const normalizeRole = (role: string | null) => role?.toLowerCase().trim() ?? "";

const GLOBAL_ROLE_PRIORITY = [
  "leder",
  "nestleder",
  "bedriftsjef",
  "næringslivssjef",
  "prosjektsjef",
  "it-sjef",
  "markedsføringssjef",
  "økonomiansvarlig",
  "hr-sjef",
];

const GLOBAL_LAST_ROLES = new Set(["mentor"]);

const subgroupImageBase =
  "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/subgroup/";

const subgroupImages: Partial<Record<Exclude<FilterKey, "Alle">, string>> = {
  Styret: `${subgroupImageBase}styret.jpg`,
  IT: `${subgroupImageBase}it.jpg`,
  Næringsliv: `${subgroupImageBase}salg.jpg`,
  Planlegging: `${subgroupImageBase}planlegging.jpg`,
  Økonomi: `${subgroupImageBase}okonomi.jpg`,
  Prosjekt: `${subgroupImageBase}prosjekt.jpg`,
  Markedsføring: `${subgroupImageBase}mf.jpg`,
};

const ROLE_PRIORITY: Partial<
  Record<Exclude<FilterKey, "Alle" | "Styret">, string[]>
> = {
  IT: ["IT-sjef", "IT"],
  Næringsliv: ["Næringslivssjef", "Bedrift"],
  Planlegging: ["Bedriftsjef", "Bedrift"],
  Økonomi: ["Økonomiansvarlig", "Økonomi"],
  Prosjekt: ["Prosjektsjef", "Prosjekt"],
  Markedsføring: ["Markedsføringssjef", "MF"],
};

const CoworkerDisplay = () => {
  const [members, setMembers] = useState<InternalRoleMember[]>([]);
  const [selectedFilter, setSelectedFilter] = useState<FilterKey>("Alle");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const fetchMembers = async () => {
      try {
        setIsLoading(true);
        setErrorMessage(null);
        const supabase = createClient();
        const { data, error } = await supabase
          .from("internal_roles")
          .select(
            "student_id, role, board, phone_number, tp_mail, Student:student_id ( id, firstname, surname, email, profile_image_url )"
          );

        if (error) {
          throw error;
        }

        const formatted: InternalRoleMember[] = (data as InternalRoleRow[]).map(
          (entry) => {
            const student = Array.isArray(entry.Student)
              ? (entry.Student[0] ?? null)
              : entry.Student;

            return {
              studentId: entry.student_id,
              role: entry.role as InternalRoleMember["role"],
              board: entry.board ?? false,
              firstname: student?.firstname ?? null,
              surname: student?.surname ?? null,
              email: entry.tp_mail ?? null,
              profileImageUrl: student?.profile_image_url ?? null,
              phone: entry.phone_number ?? null,
            } satisfies InternalRoleMember;
          }
        );

        setMembers(formatted);
      } catch (err) {
        setErrorMessage(
          err instanceof Error ? err.message : "Kunne ikke laste medlemmer."
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchMembers();
  }, []);

  const filteredMembers = useMemo(() => {
    const compareByName = (a: InternalRoleMember, b: InternalRoleMember) => {
      const nameA = `${a.firstname ?? ""} ${a.surname ?? ""}`.trim();
      const nameB = `${b.firstname ?? ""} ${b.surname ?? ""}`.trim();
      return nameA.localeCompare(nameB, "nb");
    };

    const sortWithPriority = (
      list: InternalRoleMember[],
      filter: FilterKey
    ) => {
      const priorities =
        ROLE_PRIORITY[filter as Exclude<FilterKey, "Alle" | "Styret">];
      if (!priorities || priorities.length === 0) {
        return [...list].sort(compareByName);
      }

      const normalizedPriorities = priorities.map((priority) =>
        priority.toLowerCase().trim()
      );

      const getRank = (member: InternalRoleMember) => {
        const role = member.role?.toLowerCase().trim() ?? "";
        const index = normalizedPriorities.indexOf(role);
        return index === -1 ? normalizedPriorities.length : index;
      };

      return [...list].sort((a, b) => {
        const rankDiff = getRank(a) - getRank(b);
        if (rankDiff !== 0) {
          return rankDiff;
        }
        return compareByName(a, b);
      });
    };

    if (selectedFilter === "Alle") {
      const getGlobalRank = (member: InternalRoleMember) => {
        const role = normalizeRole(member.role);
        if (GLOBAL_LAST_ROLES.has(role)) {
          return GLOBAL_ROLE_PRIORITY.length + GLOBAL_LAST_ROLES.size;
        }

        const index = GLOBAL_ROLE_PRIORITY.indexOf(role);
        if (index !== -1) {
          return index;
        }

        return GLOBAL_ROLE_PRIORITY.length;
      };

      return [...members].sort((a, b) => {
        const rankDiff = getGlobalRank(a) - getGlobalRank(b);
        if (rankDiff !== 0) {
          return rankDiff;
        }
        return compareByName(a, b);
      });
    }

    if (selectedFilter === "Styret") {
      return [...members]
        .filter((member) => member.board === true)
        .sort(compareByName);
    }

    const acceptedRoles = ROLE_GROUPS[selectedFilter];
    if (!acceptedRoles) {
      return sortWithPriority(members, selectedFilter);
    }

    const normalizedAccepted = acceptedRoles.map((role) => role.toLowerCase());

    const filtered = members.filter((member) =>
      normalizedAccepted.includes(normalizeRole(member.role))
    );

    return sortWithPriority(filtered, selectedFilter);
  }, [members, selectedFilter]);

  return (
    <div className="flex w-full min-h-screen flex-col gap-6 lg:flex-row">
      <div className="flex w-full flex-wrap gap-3 bg-tpBg p-6 lg:w-1/4 lg:flex-col">
        {BUTTONS.map((label) => {
          const isActive = selectedFilter === label;
          return (
            <button
              key={label}
              type="button"
              className={`rounded-md px-6 py-3 text-sm font-semibold transition-all duration-200 shadow-md hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-tpBlue focus-visible:ring-offset-2 ${
                isActive
                  ? "bg-tpBeige text-black"
                  : "bg-tpBlue text-white hover:bg-tpBeige hover:text-black"
              }`}
              onClick={() => setSelectedFilter(label)}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="w-full bg-tpBg p-6 lg:w-3/4">
        {errorMessage ? (
          <div className="text-center text-red-600">{errorMessage}</div>
        ) : (
          <CoworkerContainer
            members={filteredMembers}
            loading={isLoading}
            groupImageUrl={
              selectedFilter === "Alle"
                ? undefined
                : subgroupImages[selectedFilter]
            }
            groupName={selectedFilter === "Alle" ? undefined : selectedFilter}
          />
        )}
      </div>
    </div>
  );
};

export default CoworkerDisplay;
