"use client";

import { TPMember } from "@/app/global";
import React, { useState, ReactNode } from "react";
import CoworkerContainer from "./coworkerContainer";

type MedarbeideredisplayProps = {
  tpmembers: TPMember[];
};

const CoworkerDisplay = ({ tpmembers }: MedarbeideredisplayProps) => {
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const buttons = [
    {
      label: "Alle",
      description: "Her finner du en oversikt over alle våre medarbeidere.",
      content: <CoworkerContainer tpMemers={tpmembers} type={"Medarbeidere"} />,
      
    },
    {
      label: "Styret",
      description: "Styret leder organisasjonen og setter den strategiske retningen.",
      content: <CoworkerContainer tpMemers={tpmembers} type={"styret.jpg"} />,
    },
    {
      label: "IT",
      description: "IT-gruppen håndterer systemer, utvikling og drift.",
      content: <CoworkerContainer tpMemers={tpmembers} type={"it.jpg"} />,
      
    },
    {
      label: "Næringsliv",
      description: "Næringslivsgruppen jobber med samarbeid med bedrifter.",
      content: <CoworkerContainer tpMemers={tpmembers} type={"salg.jpg"} />,
    },
    {
      label: "Planlegging",
      description: "Planleggingsgruppen organiserer arrangementer og aktiviteter.",
      content: <CoworkerContainer tpMemers={tpmembers} type={"planlegging.jpg"} />,
    },
    {
      label: "Økonomi",
      description: "Økonomigruppen har ansvar for budsjett og regnskap.",
      content: <CoworkerContainer tpMemers={tpmembers} type={"okonomi.jpg"} />,
    },
    {
      label: "Prosjekt",
      description: "Prosjektgruppen utvikler og driver ulike initiativ fremover.",
      content: <CoworkerContainer tpMemers={tpmembers} type={"prosjekt.jpg"} />,
    },
    {
      label: "Markedsføring",
      description: "Markedsføringsgruppen sørger for profilering og kommunikasjon.",
      content: <CoworkerContainer tpMemers={tpmembers} type={"mf.jpg"} />,
    },
  ];

  const buttonClass =
    "bg-tpBlue text-white p-3 pr-16 pl-16 rounded-md border-b hover:bg-tpBeige hover:text-black transition-all duration-300 shadow-md hover:shadow-lg";

  return (
    <div className="flex flex-row w-full min-h-screen">
      {/* Knapper på venstre side */}
      <div className="flex flex-col w-1/4 p-6 space-y-4">
        {buttons.map((button, index) => (
          <button
            key={index}
            className={`${buttonClass} ${
              index === activeIndex ? "bg-tpBeige text-black" : ""
            }`}
            onClick={() => setActiveIndex(index)}
          >
            {button.label}
          </button>
        ))}
      </div>

      {/* Innhold på høyre side */}
      <div className="w-3/4 bg-tpBg p-6 overflow-y-auto space-y-6">
        <p className="text-lg text-gray-700">
          {buttons[activeIndex].description}
        </p>
        <div>{buttons[activeIndex].content}</div>
      </div>
    </div>
  );
};

export default CoworkerDisplay;