"use client";
import Link from "next/link";
import { useState } from 'react';




export default function About_us() {
    const [content, setContent] = useState("");

    return (
    <div className=" flex flex-row bg-slate h-screen justify-between ml-screen-1/6" >
        <div className="flex flex-col w-1/3 mt-10">
            <div className="flex flex-col">
                <button onClick={() => setContent("Dette er innholdet for Generelt.")}>
                        Generelt
                </button>
                <button>2</button>
                <button>3</button>
            </div>
        </div>
        <div>
            <h1>TEST2</h1>
        </div>
    </div>
    )
}
