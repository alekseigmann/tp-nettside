"use client";

import { useState } from "react";
import { ChevronDownIcon, ChevronUpIcon } from "@radix-ui/react-icons";

const hallOfFameData = {
    
  2025: [
    "Theodor Haugland Tangen",
    "Snorre Dragland",
    "Philip Falck Rønnes",
    "Nikolai Andvik Areshev",
    "Oskar Voldsund",
    "Birk Jonathan Ramstad",
    "Ron Felix Winther Nilsen",
  ],
  
  2024: [
    "Oskar Voldsund",
    "Birk Jonathan Ramstad",
    "Theodor Haugland Tangen",
    "Snorre Dragland",
    "Philip Falck Rønnes",
    "Nikolai Andvik Areshev",
    "Ron Felix Winther Nilsen",
  ],
 
};

export default function HallOfFame() {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="text-white space-y-4">
      {/* Sentrerer knappen horisontalt */}
      <div className="flex my-4 justify-center">
        <button
          onClick={() => setIsVisible((v) => !v)}
          aria-expanded={isVisible}
          className="inline-flex items-center gap-2 text-gray-200 hover:text-white px-3 py-2 rounded-md hover:bg-white/10 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-white/40"
        >
          {isVisible ? "Skjul Hall of Fame" : "Vis Hall of Fame"}
          {isVisible ? (
            <ChevronUpIcon className="h-4 w-4" />
          ) : (
            <ChevronDownIcon className="h-4 w-4" />
          )}
        </button>
      </div>

      {isVisible && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
          {Object.entries(hallOfFameData)
            .sort((a, b) => Number(b[0]) - Number(a[0]))
            .map(([year, names]) => (
              <div
                key={year}
                className="bg-white/5 rounded-lg p-4 border border-white/10"
              >
                <h3 className="text-lg font-bold mb-2">{year}</h3>
                <ul className="space-y-1 text-gray-200">
                  {names.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
