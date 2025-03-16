"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, ChevronDown, RotateCcw, Filter } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface FilterOption {
  value: string;
  label: string;
}

interface FilterConfig {
  id: string;
  label: string;
  value: string;
  setValue: (value: string) => void;
  options: FilterOption[];
  multiSelect?: boolean;
  selectedValues?: string[];
  onToggleOption?: (value: string) => void;
}

interface FilterToolbarProps {
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  filters: FilterConfig[];
  resetFilters: () => void;
  showResetButton?: boolean;
  searchPlaceholder?: string;
}

export default function FilterToolbar({
  searchQuery,
  setSearchQuery,
  filters,
  resetFilters,
  showResetButton = true,
  searchPlaceholder = "Filter...",
}: FilterToolbarProps) {
  // Check if any filter is active
  const isAnyFilterActive = () => {
    return (
      searchQuery !== "" ||
      filters.some(
        (filter) =>
          filter.value !== "all" ||
          (filter.multiSelect &&
            filter.selectedValues &&
            filter.selectedValues.length > 0)
      )
    );
  };

  return (
    <div className="mb-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div className="flex items-center w-full md:w-[400px] bg-white rounded-md border border-gray-200 px-3">
        <Search className="text-gray-400 mr-2 h-5 w-5" />
        <Input
          onChange={(e) => setSearchQuery(e.target.value)}
          value={searchQuery}
          placeholder={searchPlaceholder}
          className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 h-12"
        />
      </div>
      <div className="flex items-center gap-3 flex-wrap">
        {filters.map((filter) => (
          <DropdownMenu key={filter.id}>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                className={`bg-white border-gray-200 hover:bg-gray-50 h-12 px-4 ${
                  filter.value !== "all" ||
                  (filter.multiSelect &&
                    filter.selectedValues &&
                    filter.selectedValues.length > 0)
                    ? "border-primary text-primary"
                    : ""
                }`}
              >
                {filter.label}
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-[220px] max-h-[300px] overflow-y-auto"
            >
              {filter.multiSelect ? (
                // Multi-select options
                <>
                  <DropdownMenuCheckboxItem
                    key="all"
                    checked={
                      !filter.selectedValues ||
                      filter.selectedValues.length === 0
                    }
                    onCheckedChange={() => filter.setValue("all")}
                    className="py-2"
                  >
                    {filter.options[0].label}
                  </DropdownMenuCheckboxItem>
                  {filter.options.slice(1).map((option) => (
                    <DropdownMenuCheckboxItem
                      key={option.value}
                      checked={filter.selectedValues?.includes(option.value)}
                      onCheckedChange={() =>
                        filter.onToggleOption?.(option.value)
                      }
                      className="py-2"
                    >
                      {option.label}
                    </DropdownMenuCheckboxItem>
                  ))}
                </>
              ) : (
                // Single-select options
                filter.options.map((option) => (
                  <DropdownMenuCheckboxItem
                    key={option.value}
                    checked={filter.value === option.value}
                    onCheckedChange={() =>
                      filter.setValue(
                        filter.value === option.value ? "all" : option.value
                      )
                    }
                    className="py-2"
                  >
                    {option.label}
                  </DropdownMenuCheckboxItem>
                ))
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ))}

        {showResetButton && isAnyFilterActive() && (
          <Button
            variant="outline"
            className="bg-white border-gray-200 hover:bg-gray-50 h-12 w-12 p-0"
            onClick={resetFilters}
            title="Tilbakestill filtre"
          >
            <RotateCcw className="h-5 w-5" />
          </Button>
        )}
      </div>
    </div>
  );
}
