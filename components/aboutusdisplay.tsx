'use client'

import OmOss from "@/app/(user)/about_us/knapper/Om_oss/page";
import Medarbeidere from "@/app/(user)/about_us/knapper/Medarbeidere/page";
import Undergrupper from "@/app/(user)/about_us/knapper/Undergrupper/page";
// import Vor_Broskyre from "@/app/(user)/about_us/knapper/Vor_Broskyre/page";
import Prospective from "@/app/(user)/about_us/knapper/Prospective/page";
import Linjeforeninger from "@/app/(user)/about_us/knapper/Linjeforeninger/page";
import Partnere from "@/app/(user)/about_us/knapper/Partnere/page";
import { useState } from "react";
import { Tpmember } from "@/app/global";


type aboutusdisplayprops = {
    tpmembers: Tpmember[],
}

const Aboutusdisplay = ({tpmembers}: aboutusdisplayprops) => {


    const [content, setContent] = useState<string | JSX.Element>();

    const buttons = [
        { label: "Generelt", content: <OmOss /> },
        { label: "Medarbeidere", content: <Medarbeidere tpmembers={tpmembers} /> },
        { label: "Partnere", content: <Partnere /> },
        { label: "Linjeforeninger", content: <Linjeforeninger /> },
        { label: "Undergrupper", content: <Undergrupper /> },
        { label: "Prospective", content: <Prospective /> },
        // { label: "Vår brosjyre", content: <Vor_Broskyre /> },
    ];

    const buttonClass = "bg-gray-300 text-black p-2 rounded hover:bg-blue-700 hover:text-white transition duration-300";

    

    return (
        <div className="flex flex-row w-full justify-between ml-screen-1/6">
            <div className="flex flex-col w-1/3 mt-10 bg-gray-100" >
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
            <div className="flex flex-col w-2/3 mt-10 bg-blue-100 min-h-screengit overflow-y-auto">
                
                <div>{content}</div>
            </div>
        </div>
    );
}

export default Aboutusdisplay;