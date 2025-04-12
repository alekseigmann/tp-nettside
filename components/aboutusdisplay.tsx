"use client";

import { useState, ReactNode } from "react";
import { TPMember } from "@/app/global";

// Importer undermenyer
import OmOss from "@/app/om-oss/knapper/Om_oss/page";
import Medarbeidere from "@/app/om-oss/knapper/Medarbeidere/page";
import Partnere from "@/app/om-oss/knapper/Partnere/page";
import Linjeforeninger from "@/app/om-oss/knapper/Linjeforeninger/page";
import Prospective from "@/app/om-oss/knapper/Prospective/page";

// Props-type
type AboutusDisplayProps = {
  url: string;
  tpmembers: TPMember[];
  currentView: string;
  setCurrentView: (view: string) => void;
};

function Aboutusdisplay({
  tpmembers,
  url,
  currentView,
  setCurrentView,
}: AboutusDisplayProps) {
  const [content, setContent] = useState<ReactNode>(<OmOss />);

  const buttons = [
    { label: "Generelt", content: <OmOss />, view: "OmOss" },
    { label: "Medarbeidere", content: <Medarbeidere tpmembers={tpmembers} />, view: "Medarbeidere" },
    { label: "Partnere", content: <Partnere />, view: "Partnere" },
    { label: "Linjeforeninger", content: <Linjeforeninger />, view: "Linjeforeninger" },
    { label: "Prospective", content: <Prospective tpmembers={tpmembers} />, view: "Prospective" },
  ];

  const buttonClass =
    "bg-tpBlue text-gray-100 p-3 pr-16 pl-16 rounded-md border-b border-gray-100 hover:bg-blue-700 hover:text-white hover:border-blue-500 transition-all duration-300 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50";

  return (
    <div className="flex flex-col w-full items-center space-y-6">
      {/* Knappemeny */}
      <div className="flex flex-row flex-wrap gap-4 justify-center w-full p-4 bg-Tp-bg">
        {buttons.map((button, index) => (
          <button
            key={index}
            className={buttonClass}
            onClick={() => {
              setContent(button.content);
              setCurrentView(button.view);
            }}
          >
            {button.label}
          </button>
        ))}
      </div>

      {/* Innhold */}
      <div className="flex flex-col w-full bg-blue-200 min-h-screen overflow-y-auto p-6">
        <div>{content}</div>
      </div>
    </div>
  );
}

export default Aboutusdisplay;
