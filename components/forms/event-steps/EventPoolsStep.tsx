"use client";

import { useFormContext } from "react-hook-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { CalendarCheck, Info } from "lucide-react";
import type { EventFormValues } from "@/schemas";
import { useEffect, useMemo, useState } from "react";
import type { Pool } from "@/app/global";
import { GroupSelectionTable } from "@/components/admin/GroupSelectionTable";

interface StudyProgram {
  id: number;
  name: string;
  specializations: { id: number; name: string }[];
}

interface EventPoolsStepProps {
  eventId: number | null;
  groups: { id: number; name: string }[];
  studyPrograms: StudyProgram[];
}

export function EventPoolsStep({
  eventId,
  groups,
  studyPrograms,
}: EventPoolsStepProps) {
  const { watch, setValue } = useFormContext<EventFormValues>();
  const pools = watch("pools") || [];

  const { programMap, specializationMap, specializationToProgramMap } =
    useMemo(() => {
      const programMap = new Map(studyPrograms.map((p) => [p.id, p]));
      const specializationMap = new Map(
        studyPrograms.flatMap((p) =>
          (p.specializations || []).map((s) => [s.id, s])
        )
      );
      const specializationToProgramMap = new Map(
        studyPrograms.flatMap((p) =>
          (p.specializations || []).map((s) => [s.id, p])
        )
      );
      return { programMap, specializationMap, specializationToProgramMap };
    }, [studyPrograms]);

  const selectionFromPools = useMemo(() => {
    const selection: any = {};
    pools.forEach((pool) => {
      let year: number | null = null;
      if (pool.year_restriction) {
        year = pool.year_restriction - 1;
      } else {
        const yearMatch = pool.name?.match(/(\d+)\. år$/);
        if (yearMatch) {
          year = Number.parseInt(yearMatch[1], 10) - 1;
        }
      }

      if (year === null || !pool.permission_group) return;

      const key = specializationMap.has(pool.permission_group)
        ? `spec-${pool.permission_group}`
        : programMap.has(pool.permission_group)
          ? `program-${pool.permission_group}`
          : `group-${pool.permission_group}`;

      if (!selection[key]) {
        selection[key] = {
          yearCapacities: [0, 0, 0, 0, 0],
          poolIds: [undefined, undefined, undefined, undefined, undefined],
          activationTime: pool.activation_date
            ? new Date(pool.activation_date)
            : undefined,
        };
      }

      if (year >= 0 && year < 5) {
        selection[key].yearCapacities[year] = pool.capacity || 0;
        selection[key].poolIds[year] = pool.id;
      }
    });
    return selection;
  }, [pools, programMap, specializationMap]);

  const [groupSelection, setGroupSelection] = useState<any>(selectionFromPools);

  useEffect(() => {
    setGroupSelection((currentSelection: any) => {
      const newSelection = { ...currentSelection };
      Object.keys(selectionFromPools).forEach((key) => {
        if (!newSelection[key]) {
          newSelection[key] = selectionFromPools[key];
        } else {
          newSelection[key] = {
            ...selectionFromPools[key],
            expanded: newSelection[key].expanded,
          };
        }
      });
      return newSelection;
    });
  }, [selectionFromPools]);

  useEffect(() => {
    const poolsToCreate = Object.entries(groupSelection)
      .flatMap(([key, value]: [string, any]) => {
        const [type, id] = key.split("-");
        const groupId = Number.parseInt(id, 10);

        let name: string | undefined;
        if (type === "program") {
          name = programMap.get(groupId)?.name;
        } else if (type === "spec") {
          const specialization = specializationMap.get(groupId);
          const program = specializationToProgramMap.get(groupId);
          if (specialization && program) {
            name = `${program.name}, Spesialisering: ${specialization.name}`;
          } else {
            name = specialization?.name;
          }
        } else {
          name = groups.find((g) => g.id === groupId)?.name;
        }

        return value.yearCapacities
          .map((capacity: number, yearIndex: number) => {
            if (capacity > 0) {
              const year = yearIndex + 1;
              const poolName = `${name || "Ukjent gruppe"} - ${year}. år`;
              const poolId = value.poolIds?.[yearIndex];

              return {
                id: poolId,
                name: poolName,
                capacity: capacity,
                activation_date: value.activationTime
                  ? value.activationTime.toISOString()
                  : undefined,
                permission_group: groupId,
                year_restriction: year,
              };
            }
            return null;
          })
          .filter(Boolean);
      })
      .filter(Boolean);

    if (JSON.stringify(poolsToCreate) !== JSON.stringify(pools)) {
      setValue("pools", poolsToCreate as EventFormValues["pools"], {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  }, [
    groupSelection,
    pools,
    programMap,
    specializationMap,
    specializationToProgramMap,
    groups,
    setValue,
  ]);

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">
          Hvem kan melde seg på?
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Velg hvilke studieprogrammer og årstrinn som skal ha tilgang til
          arrangementet, og sett kapasitet for hver gruppe.
        </p>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-md p-4 mb-6">
        <h3 className="text-amber-800 font-medium flex items-center gap-2 mb-2">
          <CalendarCheck className="h-5 w-5" />
          Velg deltakere og kapasitet
        </h3>
        <p className="text-amber-700 text-sm">
          Velg studieprogrammer og årstrinn i tabellen under. For hver valgt
          kombinasjon kan du sette antall plasser.
        </p>
        <p className="text-amber-700 text-sm mt-2">
          <strong>Tips:</strong>
        </p>
        <ul className="text-amber-700 text-sm list-disc list-inside mt-1">
          <li>Du kan sette forskjellig kapasitet for hvert årstrinn</li>
          <li>
            La feltet være tomt eller 0 for årstrinn som ikke skal ha tilgang
          </li>
          <li>Du kan også velge spesifikke spesialiseringer</li>
        </ul>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Velg studieprogrammer og kapasitet</CardTitle>
          <CardDescription>
            Velg hvilke grupper som skal ha tilgang til arrangementet og sett
            kapasitet for hvert årstrinn
          </CardDescription>
        </CardHeader>
        <CardContent>
          <GroupSelectionTable
            studyPrograms={studyPrograms}
            onChange={setGroupSelection}
            initialSelection={groupSelection}
          />
        </CardContent>
      </Card>

      {pools.length === 0 && (
        <Alert className="bg-blue-50 border-blue-200 mt-6">
          <Info className="h-4 w-4 text-blue-500" />
          <AlertTitle className="text-blue-700">Tips</AlertTitle>
          <AlertDescription className="text-blue-600">
            Du må velge minst én gruppe og sette kapasitet for at studenter skal
            kunne melde seg på arrangementet.
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}
