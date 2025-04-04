"use client";
import { useState, ReactNode } from "react";
import { TPMember } from "@/app/global";
import OmOss from "@/app/om-oss/knapper/Om_oss/page";
import Medarbeidere from "@/app/om-oss/knapper/Medarbeidere/page";
import Partnere from "@/app/om-oss/knapper/Partnere/page";
import Linjeforeninger from "@/app/om-oss/knapper/Linjeforeninger/page";
import Undergrupper from "@/app/om-oss/knapper/Medarbeidere/Styret/page";
import Prospective from "@/app/om-oss/knapper/Prospective/page";

type aboutusdisplayprops = {
  url: String;
  tpmembers: TPMember[];
};


function Aboutusdisplay({ tpmembers, url }: aboutusdisplayprops) {
    const [content, setContent] = useState<ReactNode>(<OmOss />);


    const buttons = [
        { label: "Generelt", content: <OmOss /> },
        { label: "Medarbeidere", content: <Medarbeidere tpmembers={tpmembers} /> },
        { label: "Partnere", content: <Partnere /> },
        { label: "Linjeforeninger", content: <Linjeforeninger /> },
        { label: "Undergrupper", content: <Undergrupper url={url} /> },
        { label: "Prospective", content: <Prospective /> },
    ];


    const buttonClass = "bg-tpBlue text-gray-100 p-3 pr-16 pl-16 rounded-lg border-b border-gray-100 hover:bg-blue-700 hover:text-white hover:border-blue-500 transition-all duration-300 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50";

    return (
        <div className="flex flex-col w-full items-center space-y-6">
            <div className="flex flex-row flex-wrap gap-4 justify-center w-full p-4 bg-green-200">
                {buttons.map((button, index) => (
                    <button
                        key={index}
                        className={buttonClass}
                        onClick={() => setContent(button.content)}
                    >
                        {button.label}
                    </button>
                ))}
            </div>
            <div className="flex flex-col w-full bg-blue-200 min-h-screen overflow-y-auto p-6">
                <div>{content}</div>
            </div>

            <div className="flex flex-col w-full bg-r items-center space-y-6">

            </div>
        </div>
        

    );
}

export default Aboutusdisplay;
