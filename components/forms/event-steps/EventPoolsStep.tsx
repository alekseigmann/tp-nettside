"use client";

import {
  Controller,
  useFieldArray,
  useFormContext,
  type ControllerRenderProps,
  type UseFormRegisterReturn,
} from "react-hook-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PlusCircle, Trash2 } from "lucide-react";
import { useMemo } from "react";
import type { EventFormValues } from "@/schemas";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/datepicker";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface StudyProgram {
  id: number;
  name: string;
  specializations: { id: number; name: string }[];
}

interface EventPoolsStepProps {
  studyPrograms: StudyProgram[];
}

// A helper component to manage the permission checkboxes
function PermissionCheckbox({
  label,
  isChecked,
  onCheckedChange,
  id,
}: {
  label: string;
  isChecked: boolean;
  onCheckedChange: (checked: boolean) => void;
  id: string;
}) {
  return (
    <div className="flex items-center space-x-2">
      <Checkbox id={id} checked={isChecked} onCheckedChange={onCheckedChange} />
      <Label htmlFor={id}>{label}</Label>
    </div>
  );
}

export function EventPoolsStep({ studyPrograms }: EventPoolsStepProps) {
  const { control, watch, setValue } = useFormContext<EventFormValues>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: "pools",
  });

  const registrationType = watch("registration_type");

  const handleRegistrationTypeChange = (type: "pools" | "open") => {
    setValue("registration_type", type);
    if (type === "open") {
      // Clear all pools when switching to open registration
      remove();
      setValue("total_capacity", 50); // Default value
    } else {
      // Clear total capacity when switching to pool-based registration
      setValue("total_capacity", null);
    }
  };

  // We add a temporary `studyProgramId` to each pool object in the form state
  // to link it to the study program it represents. Zod will strip this on validation.
  const watchPools = watch("pools");

  const addedProgramIds = useMemo(
    () => new Set(watchPools?.map((p: any) => p.studyProgramId) || []),
    [watchPools]
  );

  const availablePrograms = useMemo(
    () => studyPrograms.filter((p) => !addedProgramIds.has(p.id)),
    [studyPrograms, addedProgramIds]
  );

  const handleAddProgram = (program: StudyProgram) => {
    append({
      // @ts-expect-error studyProgramId is not in the Zod schema, but is used for UI logic
      studyProgramId: program.id,
      name: program.name,
      capacity: null,
      activation_date: new Date(),
      permissions: [],
    });
  };

  const handleAddAllPrograms = () => {
    availablePrograms.forEach((p) => handleAddProgram(p));
  };

  const handlePermissionChange = (
    poolIndex: number,
    groupId: number,
    year: number,
    isChecked: boolean
  ) => {
    const pool = watchPools[poolIndex];
    const program = studyPrograms.find(
      (p) => p.id === (pool as any).studyProgramId
    );
    if (!program) return;

    type Permission = { group_id: number; year_restriction: number };

    let currentPermissions: Permission[] = pool.permissions || [];

    const isGeneralYearCheckbox = groupId === program.id;

    if (isGeneralYearCheckbox) {
      if (isChecked) {
        // Add general permission and all related specialization permissions
        currentPermissions.push({ group_id: groupId, year_restriction: year });
        program.specializations.forEach((spec) => {
          currentPermissions.push({
            group_id: spec.id,
            year_restriction: year,
          });
        });
      } else {
        // Remove general permission and all related specialization permissions
        const specIds = new Set(program.specializations.map((s) => s.id));
        currentPermissions = currentPermissions.filter(
          (p: Permission) =>
            !(
              p.year_restriction === year &&
              (p.group_id === groupId || specIds.has(p.group_id))
            )
        );
      }
    } else {
      // It's a specialization checkbox
      if (isChecked) {
        currentPermissions.push({ group_id: groupId, year_restriction: year });

        // Check if all other specializations for this year are now checked
        const allSpecsForYearChecked = program.specializations.every((spec) =>
          currentPermissions.some(
            (p: Permission) =>
              p.group_id === spec.id && p.year_restriction === year
          )
        );

        if (allSpecsForYearChecked) {
          // Add the general permission as well
          currentPermissions.push({
            group_id: program.id,
            year_restriction: year,
          });
        }
      } else {
        // Unchecking a specialization also unchecks the general year
        currentPermissions = currentPermissions.filter(
          (p: Permission) =>
            !(
              (p.group_id === groupId && p.year_restriction === year) ||
              (p.group_id === program.id && p.year_restriction === year)
            )
        );
      }
    }

    // Remove duplicates before setting value
    const uniquePermissions = Array.from(
      new Map(
        currentPermissions.map((item: Permission) => [
          `${item.group_id}-${item.year_restriction}`,
          item,
        ])
      ).values()
    );

    setValue(`pools.${poolIndex}.permissions`, uniquePermissions, {
      shouldDirty: true,
    });
  };

  return (
    <div className="space-y-6">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-900">
          Hvem kan melde seg på?
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Velg påmeldingstype og definer hvem som kan delta på arrangementet.
        </p>
      </div>

      <Controller
        control={control}
        name="registration_type"
        render={({ field }) => (
          <RadioGroup
            value={field.value}
            onValueChange={(value: "pools" | "open") =>
              handleRegistrationTypeChange(value)
            }
            className="grid grid-cols-2 gap-4"
          >
            <Label
              htmlFor="pools"
              className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary"
            >
              <RadioGroupItem value="pools" id="pools" className="sr-only" />
              <h3 className="text-lg font-semibold">Pool-basert</h3>
              <p className="text-sm text-muted-foreground text-center">
                Spesifiser grupper med egne kapasiteter.
              </p>
            </Label>
            <Label
              htmlFor="open"
              className="flex flex-col items-center justify-center rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary"
            >
              <RadioGroupItem value="open" id="open" className="sr-only" />
              <h3 className="text-lg font-semibold">Åpent for alle</h3>
              <p className="text-sm text-muted-foreground text-center">
                Én felles kapasitet for alle påmeldte.
              </p>
            </Label>
          </RadioGroup>
        )}
      />

      {registrationType === "open" && (
        <Card>
          <CardHeader>
            <CardTitle>Total Kapasitet</CardTitle>
            <CardDescription>
              Sett det totale antallet plasser som er tilgjengelig for
              arrangementet.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-w-xs">
              <Label htmlFor="total_capacity">Antall plasser</Label>
              <Input
                id="total_capacity"
                type="number"
                placeholder="f.eks. 100"
                {...control.register("total_capacity", {
                  valueAsNumber: true,
                })}
              />
            </div>
          </CardContent>
        </Card>
      )}

      {registrationType === "pools" && (
        <>
          {/* Top section for adding available programs */}
          <Card>
            <CardHeader>
              <CardTitle>Tilgjengelige Studieprogram</CardTitle>
              <CardDescription>
                Velg studieprogram fra listen under for å opprette en
                påmeldingsgruppe.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button
                onClick={handleAddAllPrograms}
                variant="outline"
                size="sm"
                disabled={availablePrograms.length === 0}
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                Legg til alle
              </Button>
              {availablePrograms.map((program) => (
                <Button
                  key={program.id}
                  variant="secondary"
                  size="sm"
                  onClick={() => handleAddProgram(program)}
                >
                  <PlusCircle className="h-4 w-4 mr-2 text-muted-foreground" />
                  {program.name}
                </Button>
              ))}
              {availablePrograms.length === 0 && (
                <p className="text-sm text-muted-foreground p-4 text-center w-full">
                  Alle programmer er lagt til.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Section for the added program pools */}
          <div className="space-y-4 pt-4">
            {fields.length === 0 && (
              <div className="text-center text-muted-foreground border-2 border-dashed rounded-lg p-12">
                <h3 className="text-lg font-semibold">
                  Ingen påmeldingsgrupper
                </h3>
                <p className="mt-1 text-sm">
                  Velg et studieprogram fra listen over for å begynne.
                </p>
              </div>
            )}
            {fields.map((field, index) => {
              const studyProgramForPool = studyPrograms.find(
                (p) => p.id === (watchPools[index] as any).studyProgramId
              );

              if (!studyProgramForPool) return null;

              return (
                <Card key={field.id} className="overflow-hidden">
                  <CardHeader className="flex flex-row items-start justify-between gap-4 bg-muted/50">
                    <div className="min-w-0 flex-1">
                      <CardTitle className="break-words">
                        {studyProgramForPool.name}
                      </CardTitle>
                      <CardDescription>
                        Sett kapasitet og velg hvem som kan melde seg på.
                      </CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="shrink-0"
                      onClick={() => remove(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </CardHeader>
                  <CardContent className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor={`pools.${index}.capacity`}>
                          Kapasitet
                        </Label>
                        <Input
                          id={`pools.${index}.capacity`}
                          type="number"
                          placeholder="Antall plasser"
                          {...control.register(`pools.${index}.capacity`, {
                            valueAsNumber: true,
                          })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`pools.${index}.activation_date`}>
                          Påmelding åpner
                        </Label>
                        <Controller
                          control={control}
                          name={`pools.${index}.activation_date`}
                          render={({ field }) => (
                            <DatePicker
                              value={field.value ?? undefined}
                              onChange={field.onChange}
                            />
                          )}
                        />
                      </div>
                    </div>

                    <Separator />

                    <div>
                      <h4 className="font-medium text-sm mb-2">
                        Generelle årstrinn
                      </h4>
                      <div className="flex flex-wrap gap-4">
                        {[1, 2, 3, 4, 5].map((year) => {
                          const permissions =
                            watchPools[index]?.permissions || [];
                          const isChecked = permissions.some(
                            (p) =>
                              p.group_id === studyProgramForPool.id &&
                              p.year_restriction === year
                          );
                          return (
                            <PermissionCheckbox
                              key={year}
                              id={`perm-${field.id}-${studyProgramForPool.id}-${year}`}
                              label={`${year}. år`}
                              isChecked={isChecked}
                              onCheckedChange={(checked) => {
                                handlePermissionChange(
                                  index,
                                  studyProgramForPool.id,
                                  year,
                                  checked
                                );
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>

                    {studyProgramForPool.specializations.length > 0 && (
                      <>
                        <Separator />
                        <div>
                          <h4 className="font-medium text-sm mb-4">
                            Spesialiseringer
                          </h4>
                          <div className="space-y-4">
                            {studyProgramForPool.specializations.map((spec) => (
                              <div key={spec.id}>
                                <p className="font-semibold text-xs mb-2">
                                  {spec.name}
                                </p>
                                <div className="flex flex-wrap gap-4">
                                  {[3, 4, 5].map((year) => {
                                    const permissions =
                                      watchPools[index]?.permissions || [];
                                    const isChecked = permissions.some(
                                      (p) =>
                                        p.group_id === spec.id &&
                                        p.year_restriction === year
                                    );
                                    return (
                                      <PermissionCheckbox
                                        key={year}
                                        id={`perm-${field.id}-${spec.id}-${year}`}
                                        label={`${year}. år`}
                                        isChecked={isChecked}
                                        onCheckedChange={(checked) => {
                                          handlePermissionChange(
                                            index,
                                            spec.id,
                                            year,
                                            checked
                                          );
                                        }}
                                      />
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
