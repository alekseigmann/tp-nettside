import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { ChevronDown, ChevronRight, Info } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format, subWeeks } from "date-fns";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import React from "react";

interface StudyProgram {
  id: number;
  name: string;
  specializations: Specialization[];
}

interface Specialization {
  id: number;
  name: string;
}

interface PoolSettings {
  yearCapacities: number[];
  expanded?: boolean;
  activationTime?: Date;
  poolIds?: (string | undefined)[];
}

export interface GroupSelection {
  [key: string]: PoolSettings;
}

interface GroupSelectionTableProps {
  studyPrograms: StudyProgram[];
  onChange?: (selection: GroupSelection) => void;
  eventStartTime?: Date;
  initialSelection?: GroupSelection;
}

export function GroupSelectionTable({
  studyPrograms,
  onChange,
  eventStartTime,
  initialSelection,
}: GroupSelectionTableProps) {
  const selection = initialSelection || {};
  const [totalCapacity, setTotalCapacity] = useState(0);

  // Update year capacity for a program/specialization
  const updateYearCapacity = (
    key: string,
    yearIndex: number,
    capacity: number
  ) => {
    const currentEntry = selection[key] || {
      yearCapacities: [0, 0, 0, 0, 0],
      expanded: false,
      activationTime: eventStartTime
        ? subWeeks(new Date(eventStartTime), 1)
        : undefined,
    };

    const newYearCapacities = [...currentEntry.yearCapacities];
    newYearCapacities[yearIndex] = Math.max(0, capacity);

    const newSelection = {
      ...selection,
      [key]: {
        ...currentEntry,
        yearCapacities: newYearCapacities,
      },
    };
    onChange?.(newSelection);
  };

  // Update activation time for a program/specialization
  const updateActivationTime = (key: string, date: Date | undefined) => {
    const currentEntry = selection[key] || {
      yearCapacities: [0, 0, 0, 0, 0],
      expanded: false,
    };
    const newSelection = {
      ...selection,
      [key]: {
        ...currentEntry,
        activationTime: date,
      },
    };
    onChange?.(newSelection);
  };

  // Toggle expansion state for a program
  const toggleExpanded = (programId: string) => {
    const currentEntry = selection[programId] || {
      yearCapacities: [0, 0, 0, 0, 0],
      expanded: false,
    };
    const newSelection = {
      ...selection,
      [programId]: {
        ...currentEntry,
        expanded: !currentEntry.expanded,
      },
    };
    onChange?.(newSelection);
  };

  // Calculate total reserved capacity
  useEffect(() => {
    const total = Object.entries(selection).reduce((sum, [_, settings]) => {
      return sum + settings.yearCapacities.reduce((yearSum, capacity) => yearSum + capacity, 0);
    }, 0);
    setTotalCapacity(total);
  }, [selection]);

  return (
    <div className="space-y-4">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[300px]">Studieprogram</TableHead>
              {[1, 2, 3, 4, 5].map((year) => (
                <TableHead key={year} className="text-center">
                  {year}. år
                </TableHead>
              ))}
              {/* <TableHead className="w-[200px] text-center">Åpner</TableHead> */}
            </TableRow>
          </TableHeader>
          <TableBody>
            {studyPrograms.map((program) => {
              const programKey = `program-${program.id}`;

              return (
                <React.Fragment key={program.id}>
                  <TableRow>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => toggleExpanded(programKey)}
                        >
                          {selection[programKey]?.expanded ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </Button>
                        {program.name}
                      </div>
                    </TableCell>
                    {[0, 1, 2, 3, 4].map((yearIndex) => (
                      <TableCell key={yearIndex} className="text-center">
                        <Input
                          type="number"
                          placeholder="0"
                          className="w-16 text-center"
                          value={
                            selection[programKey]?.yearCapacities[yearIndex] ||
                            ""
                          }
                          onChange={(e) =>
                            updateYearCapacity(
                              programKey,
                              yearIndex,
                              e.target.value === ""
                                ? 0
                                : parseInt(e.target.value)
                            )
                          }
                          min={0}
                        />
                      </TableCell>
                    ))}
                    {/* <TableCell>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !selection[programKey]?.activationTime &&
                                "text-muted-foreground"
                            )}
                            disabled={
                              !selection[programKey]?.yearCapacities.some(
                                (cap) => cap > 0
                              )
                            }
                          >
                            {selection[programKey]?.activationTime ? (
                              format(
                                selection[programKey].activationTime,
                                "PPP HH:mm"
                              )
                            ) : (
                              "Velg tidspunkt"
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent
                          className="w-auto p-0"
                          align="start"
                        >
                          <Calendar
                            mode="single"
                            selected={selection[programKey]?.activationTime}
                            onSelect={(date) =>
                              updateActivationTime(programKey, date)
                            }
                            initialFocus
                          />
                          <div className="p-3 border-t border-border">
                            <Input
                              type="time"
                              value={
                                selection[programKey]?.activationTime
                                  ? format(
                                      selection[programKey].activationTime,
                                      "HH:mm"
                                    )
                                  : ""
                              }
                              onChange={(e) => {
                                const [hours, minutes] =
                                  e.target.value.split(":");
                                const newDate =
                                  selection[programKey]?.activationTime
                                    ? new Date(
                                        selection[programKey].activationTime
                                      )
                                    : new Date();
                                newDate.setHours(parseInt(hours, 10));
                                newDate.setMinutes(parseInt(minutes, 10));
                                updateActivationTime(programKey, newDate);
                              }}
                            />
                          </div>
                        </PopoverContent>
                      </Popover>
                    </TableCell> */}
                  </TableRow>
                  {selection[programKey]?.expanded &&
                    (program.specializations || []).map((spec) => {
                      const specKey = `spec-${spec.id}`;

                      return (
                        <TableRow key={spec.id} className="bg-muted/50">
                          <TableCell className="pl-10">{spec.name}</TableCell>
                          {[0, 1, 2, 3, 4].map((yearIndex) => (
                            <TableCell
                              key={yearIndex}
                              className="text-center"
                            >
                              <Input
                                type="number"
                                placeholder="0"
                                className="w-16 text-center"
                                value={
                                  selection[specKey]?.yearCapacities[
                                    yearIndex
                                  ] || ""
                                }
                                onChange={(e) =>
                                  updateYearCapacity(
                                    specKey,
                                    yearIndex,
                                    e.target.value === ""
                                      ? 0
                                      : parseInt(e.target.value)
                                  )
                                }
                                min={0}
                              />
                            </TableCell>
                          ))}
                          {/* <TableCell>
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  className={cn(
                                    "w-full justify-start text-left font-normal",
                                    !selection[specKey]?.activationTime &&
                                      "text-muted-foreground"
                                  )}
                                  disabled={
                                    !selection[specKey]?.yearCapacities.some(
                                      (cap) => cap > 0
                                    )
                                  }
                                >
                                  {selection[specKey]?.activationTime ? (
                                    format(
                                      selection[specKey].activationTime,
                                      "PPP HH:mm"
                                    )
                                  ) : (
                                    "Velg tidspunkt"
                                  )}
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent
                                className="w-auto p-0"
                                align="start"
                              >
                                <Calendar
                                  mode="single"
                                  selected={
                                    selection[specKey]?.activationTime
                                  }
                                  onSelect={(date) =>
                                    updateActivationTime(specKey, date)
                                  }
                                  initialFocus
                                />
                                <div className="p-3 border-t border-border">
                                  <Input
                                    type="time"
                                    value={
                                      selection[specKey]?.activationTime
                                        ? format(
                                            selection[specKey]
                                              .activationTime,
                                            "HH:mm"
                                          )
                                        : ""
                                    }
                                    onChange={(e) => {
                                      const [hours, minutes] =
                                        e.target.value.split(":");
                                      const newDate =
                                        selection[specKey]?.activationTime
                                          ? new Date(
                                              selection[specKey]
                                                .activationTime
                                            )
                                          : new Date();
                                      newDate.setHours(
                                        parseInt(hours, 10)
                                      );
                                      newDate.setMinutes(
                                        parseInt(minutes, 10)
                                      );
                                      updateActivationTime(specKey, newDate);
                                    }}
                                  />
                                </div>
                              </PopoverContent>
                            </Popover>
                          </TableCell> */}
                        </TableRow>
                      );
                    })}
                </React.Fragment>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <div className="rounded-md border p-4">
        <div className="flex justify-between items-center">
          <span className="font-medium">Totalt antall plasser:</span>
          <span className="text-lg font-semibold">{totalCapacity}</span>
        </div>
      </div>
    </div>
  );
} 