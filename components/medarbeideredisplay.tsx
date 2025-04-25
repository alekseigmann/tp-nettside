"use client";

import { TPMember } from "@/app/global";
import Alle from "@/app/om-oss/knapper/Medarbeidere/Alle/page";
import IT from "@/app/om-oss/knapper/Medarbeidere/IT/page";
import Markedsforing from "@/app/om-oss/knapper/Medarbeidere/Markedsforing/page";
import Naeringsliv from "@/app/om-oss/knapper/Medarbeidere/Naeringsliv/page";
import Okonomi from "@/app/om-oss/knapper/Medarbeidere/Okonomi/page";
import Planlegging from "@/app/om-oss/knapper/Medarbeidere/Planlegging/page";
import Prosjekt from "@/app/om-oss/knapper/Medarbeidere/Prosjekt/page";
import Styret from "@/app/om-oss/knapper/Medarbeidere/Styret/page";
import React, { useState, ReactNode } from "react";

type MedarbeideredisplayProps = {
  url: string;
  tpmembers: TPMember[];
};

const Medarbeideredisplay = ({ tpmembers, url }: MedarbeideredisplayProps) => {
  const [content, setContent] = useState<ReactNode>(
    <Alle tpmembers={tpmembers} />
  );
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const buttons = [
    { label: "Alle", content: <Alle tpmembers={tpmembers} /> },
    { label: "IT", content: <IT tpmembers={tpmembers} /> },
    { label: "Styret", content: <Styret tpmembers={tpmembers} /> },
    { label: "Næringsliv", content: <Naeringsliv tpmembers={tpmembers} /> },
    { label: "Økonomi", content: <Okonomi tpmembers={tpmembers} /> },
    { label: "Planlegging", content: <Planlegging tpmembers={tpmembers} /> },
    { label: "Prosjekt", content: <Prosjekt tpmembers={tpmembers} /> },
    {
      label: "Markedsføring",
      content: <Markedsforing tpmembers={tpmembers} />,
    },
  ];

  const buttonClass =
    "bg-tpBlue text-white p-3 pr-16 pl-16 rounded-md border-b hover:bg-tpBeige hover:text-black transition-all duration-300 shadow-md hover:shadow-lg";

  return (
    <div className="flex flex-row w-full min-h-screen">
      {/* Knapper på venstre side */}
      <div className="flex flex-col w-1/4 p-6">
        {buttons.map((button, index) => (
          <button
            key={index}
            className={`${buttonClass}`}
            onClick={() => {
              setContent(button.content);
              setActiveIndex(index);
            }}
          >
            {button.label}
          </button>
        ))}
      </div>

      {/* Innhold på høyre side */}
      <div className="w-3/4 bg-Tp-bg p-6 overflow-y-auto">{content}</div>
    </div>
  );
};

export default Medarbeideredisplay;
