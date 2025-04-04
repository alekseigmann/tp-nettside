
import React from "react";
import { TPMember } from "@/app/global";

type Props = {
  tpmembers?: TPMember[];
};

const imageUrl =
    "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/subgroup/mf.jpg";


    const Markedsforing = ({ tpmembers = [] }: Props) => {
    return (
        <div className="flex w-full h-[70vh]">
          <img
            src={imageUrl}
            alt="Brukbart julekort"
            className="w-full h-full object-cover"
            style={{ objectPosition: "50% 15%" }}
          />
        </div>
    )
}

export default Markedsforing;