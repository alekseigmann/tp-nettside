'use client';

import React from "react";
import { TPMember } from "@/app/global";
import Medarbeideredisplay from "@/components/medarbeideredisplay";
type Medarbeidereprops = {
    tpmembers: TPMember[],
}

const Medarbeidere = ({ tpmembers }: Medarbeidereprops) => {
    return (
        <div className="flex space-x-8 p-4">
            {/* Første div */}
            <div className="bg-blue-100 h-screen ml-10 m-10 p-4 w-1/3">
                <h1 className="text-2xl md:text-3xl lg:text-4xl font-semibold mb-6">
                    Andre Kolonne
                </h1>
                
                <Medarbeideredisplay url={""} tpmembers={[]}></Medarbeideredisplay>
            </div>
            {/* Andre div */}
            <div className="bg-red-100 h-screen ml-10 m-10 p-4 w-1/2">
                <h1 className="text-2xl md:text-3xl lg:text-4xl font-semibold mb-6">
                    Teknologiportens medarbeidere
                </h1>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-black">
                    {tpmembers.map((member, index) => (
                        <div key={index} className="flex items-center space-x-4">
                            <img 
                                className="w-24 h-32 object-cover rounded-lg" 
                                src={member.picture_url ?? "/default-image.jpg"} 
                                alt={member.name ?? "Ukjent navn"} 
                            />
                            <div>
                                <h2 className="font-bold text-lg">{member.name}</h2>
                                <p className="text-gray-600">{member.position}</p>
                                <p className="text-gray-600">{String(member.phone)}</p>
                                <a href={`mailto:${member.tp_mail}`} className="text-blue-500 underline">Epost</a>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Andre div */}
            
        </div>
    );
}

export default Medarbeidere;
