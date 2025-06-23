"use client";

import { TPMember } from "@/app/global";
import React, { useState, ReactNode } from "react";
import CoworkerContainer from "./coworkerContainer";

type MedarbeideredisplayProps = {
  tpmembers: TPMember[];
};

const coworkerDisplay = ({ tpmembers }: MedarbeideredisplayProps) => {
  const [content, setContent] = useState<ReactNode>(
    <CoworkerContainer tpMemers={tpmembers} type={"Medarbeidere"} />
  );
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const buttons = [
    {
      label: "Alle",
      content: <CoworkerContainer tpMemers={tpmembers} type={"Medarbeidere"} />,
    },
    {
      label: "Styret",
      content: <CoworkerContainer tpMemers={tpmembers} type={"styret.jpg"} />,
    },
    {
      label: "IT",
      content: <CoworkerContainer tpMemers={tpmembers} type={"it.jpg"} />,
    },
    {
      label: "Næringsliv",
      content: <CoworkerContainer tpMemers={tpmembers} type={"salg.jpg"} />,
    },
    {
      label: "Planlegging",
      content: (
        <CoworkerContainer tpMemers={tpmembers} type={"planlegging.jpg"} />
      ),
    },
    {
      label: "Økonomi",
      content: <CoworkerContainer tpMemers={tpmembers} type={"okonomi.jpg"} />,
    },
    {
      label: "Prosjekt",
      content: <CoworkerContainer tpMemers={tpmembers} type={"prosjekt.jpg"} />,
    },
    {
      label: "Markedsføring",
      content: <CoworkerContainer tpMemers={tpmembers} type={"mf.jpg"} />,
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

export default coworkerDisplay;
