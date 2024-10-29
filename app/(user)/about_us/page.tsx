"use client";
import Link from "next/link";
import { useState } from 'react';




export default function About_us() {
    const [content, setContent] = useState("");

 

    return (
        <div className="flex flex-row bg-slate h-screen justify-between ml-screen-1/6">
            <div className="flex flex-col w-1/3 mt-10 bg-tpBlue">
                <div className="flex flex-col pl-32 pr-32">
                    <button className="bg-gray-300 text-black p-2 rounded hover:bg-blue-700 hover:text-white transition duration-300" onClick={() => setContent("Dette er innholdet for Generelt.Om Teknologiporten")}>
                        Generelt
                    </button>
                    
                    <button className="bg-gray-300 text-black p-2 rounded hover:bg-blue-700 hover:text-white transition duration-300" onClick={() => setContent("Dette er innholdet for Medarbeidere.")}>
                        Medarbeidere
                    </button>
                    <button className="bg-gray-300 text-black p-2 rounded hover:bg-blue-700 hover:text-white transition duration-300" onClick={() => setContent("Dette er innholdet for Partnere.")}>
                        Linjeforeninger
                    </button>
                    <button className="bg-gray-300 text-black p-2 rounded hover:bg-blue-700 hover:text-white transition duration-300" onClick={() => setContent("Dette er innholdet for Generelt.")}>
                        Undergrupper
                    </button>
                    <button className="bg-gray-300 text-black p-2 rounded hover:bg-blue-700 hover:text-white transition duration-300" onClick={() => setContent("Dette er innholdet for Medarbeidere.")}>
                        Prospective
                    </button>
                    <button className="bg-gray-300 text-black p-2 rounded hover:bg-blue-700 hover:text-white transition duration-300" onClick={() => setContent("Dette er innholdet for Partnere.")}>
                        Vår brossjyre
                    </button>
                </div>
            </div>
            <div className="flex flex-col w-2/3 mt-10 bg-blue-100">
                <h1>TEST2</h1>
                <p>{content}</p> {/* Display content here */}
            </div>
        </div>
    );
}
