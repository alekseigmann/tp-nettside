// components/EventFilter.tsx
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox"; // Make sure you have this component

interface EventFilterProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedYear: string;
  setSelectedYear: (year: string) => void;
  selectedLine: string | null;
  setSelectedLine: (line: string | null) => void;
}

const EventFilter = ({
  searchQuery,
  setSearchQuery,
  selectedYear,
  setSelectedYear,
  selectedLine,
  setSelectedLine,
}: EventFilterProps) => {
  const years = ["1.", "2.", "3.", "4.", "5."];

  const allOptions = [
    "Alle",
    "Teknologiporten",
    "Prospective",
    "Smørekoppen",
    "Hybrida",
    "Leonardo",
    "Aarhønen",
    "Mannhullet",
    "EMIL",
    "Berg",
  ];

  return (
    <div className="w-64 flex-shrink-0 space-y-4">
      <div className="bg-white rounded-lg p-6 shadow-sm">
        {/* Search Input */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Søk..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Linjeforeninger and other options */}
        <div className="mb-6">
          <h3 className="font-medium mb-3">Stillingstype</h3>
          <ul className="space-y-2">
            {allOptions.map((option) => (
              <li
                key={option}
                className="flex items-center space-x-2 hover:bg-gray-50 p-1 rounded cursor-pointer transition-colors"
                onClick={() => setSelectedLine(option === null ? null : option)}
              >
                <Checkbox
                  checked={selectedLine === option}
                  onCheckedChange={() =>
                    setSelectedLine(option === null ? null : option)
                  }
                  className="data-[state=checked]:bg-tpBlue data-[state=checked]:border-tpblue"
                />
                <span
                  className={`${selectedLine === option ? "font-medium" : ""}`}
                >
                  {option}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Year Selection */}
        <div className="mb-6">
          <h3 className="font-medium mb-3">Årstrinn</h3>
          <div className="flex gap-2">
            {years.map((year) => (
              <button
                key={year}
                onClick={() =>
                  setSelectedYear(selectedYear === year ? "" : year)
                }
                className={`w-8 h-8 rounded-full border transition-colors
                  ${
                    selectedYear === year
                      ? "bg-tpBlue text-white border-tpBlue"
                      : "border-tpBlue text-gray-700 hover:border-tpBLue"
                  }`}
              >
                {year}
              </button>
            ))}
          </div>
        </div>

        {/* Reset Button */}
        <button
          onClick={() => {
            setSearchQuery("");
            setSelectedYear("");
            setSelectedLine(null);
          }}
          className="w-full py-2 px-4 bg-gray-900 text-white rounded-md hover:bg-gray-800 transition-colors"
        >
          Nullstill filtre
        </button>
      </div>
    </div>
  );
};

export default EventFilter;
