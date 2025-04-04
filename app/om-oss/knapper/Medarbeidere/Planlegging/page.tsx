import React from "react";
import { TPMember } from "@/app/global";

type Props = {
  tpmembers?: TPMember[];
};

const imageUrl =
    "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/subgroup/it.jpg";

  const Planlegging = ({ tpmembers = [] }: Props) => {
  return (
    <><div className="flex w-full h-[70vh]">
      <img
        src={imageUrl}
        alt="Brukbart julekort"
        className="w-full h-full object-cover"
        style={{ objectPosition: "50% 15%" }} />
    </div><div>
        <h2 className="text-xl font-bold mb-4">Planlegging</h2>


        {tpmembers.map((member, index) => (
          <div key={index}>{member.name}</div>
        ))}
      </div></>

  );
};

export default Planlegging;
