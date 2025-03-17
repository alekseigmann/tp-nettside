import { Users } from "lucide-react";

interface RegistrationStatsProps {
  registeredCount: number;
  waitlistCount: number;
  totalCapacity: number;
  onClick?: () => void;
}

export function RegistrationStats({
  registeredCount,
  waitlistCount,
  totalCapacity,
  onClick,
}: RegistrationStatsProps) {
  return (
    <>
      <div className="flex gap-2 mb-3 text-xs">
        <div className="flex-1 bg-blue-50 border border-blue-100 rounded px-2 py-1.5">
          <div className="flex items-center gap-1 text-blue-800 font-medium">
            <Users className="h-3 w-3" />
            <span>
              Påmeldte:{" "}
              <span className="font-bold text-blue-700">{registeredCount}</span>
              {totalCapacity > 0 && (
                <span className="text-blue-600">/{totalCapacity}</span>
              )}
            </span>
          </div>
        </div>

        {waitlistCount > 0 && (
          <div className="flex-1 bg-amber-50 border border-amber-100 rounded px-2 py-1.5">
            <div className="flex items-center gap-1 text-amber-800 font-medium">
              <Users className="h-3 w-3" />
              <span>
                Venteliste:{" "}
                <span className="font-bold text-amber-700">
                  {waitlistCount}
                </span>
              </span>
            </div>
          </div>
        )}
      </div>

      <div
        className="bg-gray-100 rounded-lg p-4 mb-4 cursor-pointer hover:bg-gray-200 transition-colors"
        onClick={onClick}
      >
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center">
            <h3 className="text-gray-600 text-sm mb-1">Studenter</h3>
            <p className="font-bold text-lg">
              {registeredCount}/{totalCapacity || "∞"}
            </p>
          </div>
          <div className="text-center">
            <h3 className="text-gray-600 text-sm mb-1">Venteliste</h3>
            <p className="font-bold text-lg">
              {waitlistCount}/{waitlistCount > 0 ? "∞" : "0"}
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
