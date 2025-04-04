import React from "react";
import { TPMember } from "@/app/global";

type Props = {
  tpmembers?: TPMember[];
};

const Planlegging = ({ tpmembers = [] }: Props) => {
  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Planlegging</h2>
      {tpmembers.map((member, index) => (
        <div key={index}>{member.name}</div>
      ))}
    </div>
  );
};

export default Planlegging;
