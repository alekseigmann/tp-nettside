'use client';

import OmOss from "@/app/(user)/about_us/knapper/Om_oss/page";
import Medarbeidere from "@/app/(user)/about_us/knapper/Medarbeidere/page";
import Undergrupper from "@/app/(user)/about_us/knapper/Undergrupper/page";
import Prospective from "@/app/(user)/about_us/knapper/Prospective/page";
import Linjeforeninger from "@/app/(user)/about_us/knapper/Linjeforeninger/page";
import Partnere from "@/app/(user)/about_us/knapper/Partnere/page";
import { useState, ReactNode } from "react";
import { Tpmember } from "@/app/global";

type aboutusdisplayprops = {
    url: String,
    tpmembers: Tpmember[],
}

const Aboutusdisplay = ({ tpmembers, url }: aboutusdisplayprops) => {
    const [content, setContent] = useState<ReactNode>(<OmOss />);

    const buttons = [
        { label: "Generelt", content: <OmOss /> },
        { label: "Medarbeidere", content: <Medarbeidere tpmembers={tpmembers} /> },
        { label: "Partnere", content: <Partnere /> },
        { label: "Linjeforeninger", content: <Linjeforeninger /> },
        { label: "Undergrupper", content: <Undergrupper url={url} /> },
        { label: "Prospective", content: <Prospective /> },
    ];

    const buttonClass = "bg-tpBlue text-gray-100 p-3 rounded-lg border-b border-gray-100 hover:bg-blue-700 hover:text-white hover:border-blue-500 transition-all duration-300 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50";





    return (
        <div className="flex flex-row w-full justify-between ml-screen-1/6">
            <div className="flex flex-col w-1/3 mt-10 bg-gray-100">
                <div className="flex flex-col pl-32 pr-32">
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
            </div>
            <div className="flex flex-col w-2/3 mt-10 bg-blue-100 min-h-screen overflow-y-auto">
                <div>{content}</div>
            </div>
        </div>
    );
}

export default Aboutusdisplay;
