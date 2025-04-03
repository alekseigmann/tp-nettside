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
  years: boolean[];
  expanded?: boolean;
  capacity?: number;
  activationTime?: Date;
}

interface GroupSelection {
  [key: string]: PoolSettings;
}

interface GroupSelectionTableProps {
  studyPrograms: StudyProgram[];
  onChange?: (selection: GroupSelection) => void;
  eventStartTime?: Date; // Added to calculate default activation time
}

export function GroupSelectionTable({
  studyPrograms,
  onChange,
  eventStartTime,
}: GroupSelectionTableProps) {
  const [selection, setSelection] = useState<GroupSelection>({});
  const [totalCapacity, setTotalCapacity] = useState(0);
  const [openCapacity, setOpenCapacity] = useState(0);

  // Initialize selection state for a program or specialization
  const initializeSelection = (key: string) => {
    if (!selection[key]) {
      const defaultActivationTime = eventStartTime 
        ? subWeeks(new Date(eventStartTime), 1)
        : undefined;

      setSelection((prev) => ({
        ...prev,
        [key]: {
          years: [false, false, false, false, false],
          expanded: false,
          capacity: undefined,
          activationTime: defaultActivationTime,
        },
      }));
    }
  };

  // Toggle year selection for a program/specialization
  const toggleYear = (key: string, yearIndex: number) => {
    initializeSelection(key);
    setSelection((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        years: prev[key].years.map((year, i) =>
          i === yearIndex ? !year : year
        ),
      },
    }));
    onChange?.(selection);
  };

  // Update capacity for a program/specialization
  const updateCapacity = (key: string, capacity: number | undefined) => {
    setSelection((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        capacity,
      },
    }));
    onChange?.(selection);
  };

  // Update activation time for a program/specialization
  const updateActivationTime = (key: string, date: Date | undefined) => {
    setSelection((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        activationTime: date,
      },
    }));
    onChange?.(selection);
  };

  // Toggle expansion state for a program
  const toggleExpanded = (programId: string) => {
    setSelection((prev) => ({
      ...prev,
      [programId]: {
        ...prev[programId],
        expanded: !prev[programId]?.expanded,
      },
    }));
  };

  // Toggle all years for a program/specialization
  const toggleAllYears = (key: string, value: boolean) => {
    initializeSelection(key);
    setSelection((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        years: new Array(5).fill(value),
      },
    }));
    onChange?.(selection);
  };

  // Toggle all programs and specializations for a specific year
  const toggleYearColumn = (yearIndex: number) => {
    const newSelection = { ...selection };
    const allChecked = Object.values(selection).every(
      (item) => item.years[yearIndex]
    );

    studyPrograms.forEach((program) => {
      const programKey = `program-${program.id}`;
      if (!newSelection[programKey]) {
        newSelection[programKey] = {
          years: new Array(5).fill(false),
          expanded: false,
        };
      }
      newSelection[programKey].years[yearIndex] = !allChecked;

      program.specializations.forEach((spec) => {
        const specKey = `spec-${spec.id}`;
        if (!newSelection[specKey]) {
          newSelection[specKey] = {
            years: new Array(5).fill(false),
          };
        }
        newSelection[specKey].years[yearIndex] = !allChecked;
      });
    });

    setSelection(newSelection);
    onChange?.(newSelection);
  };

  // Calculate total reserved capacity
  useEffect(() => {
    const total = Object.entries(selection).reduce((sum, [_, settings]) => {
      if (settings.years.some(year => year) && settings.capacity) {
        return sum + settings.capacity;
      }
      return sum;
    }, 0);
    setTotalCapacity(total + openCapacity);
  }, [selection, openCapacity]);

  return (
    <div className="space-y-4">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[300px]">Studieprogram</TableHead>
              {[1, 2, 3, 4, 5].map((year) => (
                <TableHead key={year} className="text-center">
                  <Button
                    variant="ghost"
                    className="h-8 p-0 hover:bg-transparent"
                    onClick={() => toggleYearColumn(year - 1)}
                  >
                    {year}. år
                  </Button>
                </TableHead>
              ))}
              <TableHead className="w-[100px] text-center">Plasser</TableHead>
              <TableHead className="w-[200px] text-center">Åpner</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {studyPrograms.map((program) => {
              const programKey = `program-${program.id}`;
              initializeSelection(programKey);

              return (
                <>
                  <TableRow key={program.id}>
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
                        <Checkbox
                          checked={selection[programKey]?.years[yearIndex]}
                          onCheckedChange={() =>
                            toggleYear(programKey, yearIndex)
                          }
                        />
                      </TableCell>
                    ))}
                    <TableCell>
                      <div className="flex justify-center">
                        <Input
                          type="number"
                          placeholder="Antall"
                          className="w-20 text-center"
                          value={selection[programKey]?.capacity || ""}
                          onChange={(e) => updateCapacity(
                            programKey,
                            e.target.value === "" ? undefined : parseInt(e.target.value)
                          )}
                          disabled={!selection[programKey]?.years.some(y => y)}
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full justify-start text-left font-normal",
                              !selection[programKey]?.activationTime && "text-muted-foreground"
                            )}
                            disabled={!selection[programKey]?.years.some(y => y)}
                          >
                            {selection[programKey]?.activationTime ? (
                              format(selection[programKey].activationTime, "PPP HH:mm")
                            ) : (
                              "Velg tidspunkt"
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={selection[programKey]?.activationTime}
                            onSelect={(date) => updateActivationTime(programKey, date)}
                            initialFocus
                          />
                          <div className="p-3 border-t border-border">
                            <Input
                              type="time"
                              value={selection[programKey]?.activationTime 
                                ? format(selection[programKey].activationTime, "HH:mm")
                                : ""}
                              onChange={(e) => {
                                const [hours, minutes] = e.target.value.split(":");
                                const newDate = selection[programKey]?.activationTime
                                  ? new Date(selection[programKey].activationTime)
                                  : new Date();
                                newDate.setHours(parseInt(hours, 10));
                                newDate.setMinutes(parseInt(minutes, 10));
                                updateActivationTime(programKey, newDate);
                              }}
                            />
                          </div>
                        </PopoverContent>
                      </Popover>
                    </TableCell>
                  </TableRow>
                  {selection[programKey]?.expanded &&
                    program.specializations.map((spec) => {
                      const specKey = `spec-${spec.id}`;
                      initializeSelection(specKey);

                      return (
                        <TableRow
                          key={spec.id}
                          className="bg-muted/50"
                        >
                          <TableCell className="pl-10">
                            {spec.name}
                          </TableCell>
                          {[0, 1, 2, 3, 4].map((yearIndex) => (
                            <TableCell
                              key={yearIndex}
                              className="text-center"
                            >
                              <Checkbox
                                checked={
                                  selection[specKey]?.years[yearIndex]
                                }
                                onCheckedChange={() =>
                                  toggleYear(specKey, yearIndex)
                                }
                              />
                            </TableCell>
                          ))}
                          <TableCell>
                            <div className="flex justify-center">
                              <Input
                                type="number"
                                placeholder="Antall"
                                className="w-20 text-center"
                                value={selection[specKey]?.capacity || ""}
                                onChange={(e) => updateCapacity(
                                  specKey,
                                  e.target.value === "" ? undefined : parseInt(e.target.value)
                                )}
                                disabled={!selection[specKey]?.years.some(y => y)}
                              />
                            </div>
                          </TableCell>
                          <TableCell>
                            <Popover>
                              <PopoverTrigger asChild>
                                <Button
                                  variant="outline"
                                  className={cn(
                                    "w-full justify-start text-left font-normal",
                                    !selection[specKey]?.activationTime && "text-muted-foreground"
                                  )}
                                  disabled={!selection[specKey]?.years.some(y => y)}
                                >
                                  {selection[specKey]?.activationTime ? (
                                    format(selection[specKey].activationTime, "PPP HH:mm")
                                  ) : (
                                    "Velg tidspunkt"
                                  )}
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                  mode="single"
                                  selected={selection[specKey]?.activationTime}
                                  onSelect={(date) => updateActivationTime(specKey, date)}
                                  initialFocus
                                />
                                <div className="p-3 border-t border-border">
                                  <Input
                                    type="time"
                                    value={selection[specKey]?.activationTime 
                                      ? format(selection[specKey].activationTime, "HH:mm")
                                      : ""}
                                    onChange={(e) => {
                                      const [hours, minutes] = e.target.value.split(":");
                                      const newDate = selection[specKey]?.activationTime
                                        ? new Date(selection[specKey].activationTime)
                                        : new Date();
                                      newDate.setHours(parseInt(hours, 10));
                                      newDate.setMinutes(parseInt(minutes, 10));
                                      updateActivationTime(specKey, newDate);
                                    }}
                                  />
                                </div>
                              </PopoverContent>
                            </Popover>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                </>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <div className="rounded-md border p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="font-medium">Åpne plasser</h3>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger>
                  <Info className="h-4 w-4 text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                  <p className="max-w-xs">
                    Disse plassene er tilgjengelige for alle som har tilgang til minst én pool.
                    Denne funksjonen er ikke tilgjengelig enda.
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <div className="flex items-center gap-4">
            <Input
              type="number"
              placeholder="Antall åpne plasser"
              className="w-20 text-center"
              value={openCapacity || ""}
              onChange={(e) => setOpenCapacity(e.target.value === "" ? 0 : parseInt(e.target.value))}
              disabled={true}
            />
          </div>
        </div>

        <div className="flex justify-between items-center pt-2 border-t">
          <span className="font-medium">Totalt antall plasser:</span>
          <span className="text-lg font-semibold">{totalCapacity}</span>
        </div>
      </div>
    </div>
  );
} 