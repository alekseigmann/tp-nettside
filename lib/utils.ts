import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { DATE_CONFIG, TIME_FORMAT } from "./config";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function convertToLocaleString(date: Date) {
  return date.toLocaleString(DATE_CONFIG.language, DATE_CONFIG.format);
}

export function formatEventDateTime(start_time: Date, end_time?: Date) {
  if (!end_time) return convertToLocaleString(start_time);

  if (start_time.getDate() === end_time.getDate()) {
    return `${convertToLocaleString(start_time)} - ${end_time.toLocaleTimeString(
      TIME_FORMAT.language,
      TIME_FORMAT.format
    )}`;
  }

  return `${convertToLocaleString(start_time)} - ${convertToLocaleString(end_time)}`;
}
