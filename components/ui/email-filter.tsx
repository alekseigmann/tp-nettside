"use client";

import type React from "react";
import { useState, useEffect } from "react";
import { Input } from "./input";
import { Search } from "lucide-react";
import { Button } from "./button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { ChevronDown } from "lucide-react";

interface EmailFilterProps {
  onFilterChange?: (filter: string, selectedColumns: string[]) => void;
  placeholder?: string;
  className?: string;
  value?: string;
  selectedFilters?: string[];
}

export function EmailFilter({
  onFilterChange,
  placeholder = "Filter emails...",
  className,
  value,
  selectedFilters,
}: EmailFilterProps) {
  const [filter, setFilter] = useState(value || "");
  const [selectedColumns, setSelectedColumns] = useState<string[]>(
    selectedFilters || ["sender", "subject"]
  );

  useEffect(() => {
    if (value !== undefined) {
      setFilter(value);
    }
    if (selectedFilters) {
      setSelectedColumns(selectedFilters);
    }
  }, [value, selectedFilters]);

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setFilter(value);
    onFilterChange?.(value, selectedColumns);
  };

  const toggleFilter = (value: string) => {
    const newFilters = selectedColumns.includes(value)
      ? selectedColumns.filter((item) => item !== value)
      : [...selectedColumns, value];

    setSelectedColumns(newFilters);
    onFilterChange?.(filter, newFilters);
  };

  return (
    <div className={`flex items-center justify-between ${className}`}>
      <div className="flex items-center w-[400px] bg-white rounded-md border border-gray-200 px-3">
        <Search className="text-gray-400 mr-2 h-5 w-5 flex-shrink-0" />
        <Input
          value={filter}
          onChange={handleFilterChange}
          placeholder={placeholder}
          className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 h-10"
        />
      </div>

      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              className="bg-white border-gray-200 hover:bg-gray-50"
            >
              Columns
              <ChevronDown className="ml-2 h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[200px]">
            <DropdownMenuCheckboxItem
              checked={selectedColumns.includes("sender")}
              onCheckedChange={() => toggleFilter("sender")}
            >
              Sender
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={selectedColumns.includes("subject")}
              onCheckedChange={() => toggleFilter("subject")}
            >
              Subject
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={selectedColumns.includes("date")}
              onCheckedChange={() => toggleFilter("date")}
            >
              Date
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={selectedColumns.includes("attachments")}
              onCheckedChange={() => toggleFilter("attachments")}
            >
              Attachments
            </DropdownMenuCheckboxItem>
            <DropdownMenuCheckboxItem
              checked={selectedColumns.includes("content")}
              onCheckedChange={() => toggleFilter("content")}
            >
              Content
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
