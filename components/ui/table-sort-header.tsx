"use client";

import type { Column } from "@tanstack/react-table";
import { ArrowDownUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface TableSortHeaderProps<TData, TValue> {
  column: Column<TData, TValue>;
  title: string;
  className?: string;
}

export function TableSortHeader<TData, TValue>({
  column,
  title,
  className,
}: TableSortHeaderProps<TData, TValue>) {
  const isSorted = column.getIsSorted();

  return (
    <div
      className="flex items-center justify-between w-full cursor-pointer select-none"
      onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
    >
      <span className="font-medium text-base">{title}</span>
      <div className="flex items-center">
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="ml-2"
        >
          <path
            d="M8 3.5V12.5M8 3.5L5 6.5M8 3.5L11 6.5M8 12.5L5 9.5M8 12.5L11 9.5"
            stroke="#6B7280"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
