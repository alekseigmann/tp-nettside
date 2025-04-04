'use client';

import React, { useState } from "react";
import { TPMember } from "@/app/global";
import Medarbeideredisplay from "@/components/medarbeideredisplay";
type Medarbeidereprops = {
    tpmembers: TPMember[],
}


const Medarbeidere = ({ tpmembers }: Medarbeidereprops) => {
    const[selected, setSelected] = useState("alle")

    
    return (
        <div className="flex space-x-8 p-4">
            <Medarbeideredisplay url={""} tpmembers={tpmembers}></Medarbeideredisplay>
            {/* Andre div */}

        </div>
    );
}

export default Medarbeidere;
