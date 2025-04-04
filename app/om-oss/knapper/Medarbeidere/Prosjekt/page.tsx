
import React from "react";
import { TPMember } from "@/app/global";

type Props = {
  tpmembers?: TPMember[];
};


const Prosjekt = ({ tpmembers = [] }: Props) =>{
    return (
        <div>
            Halla prosjekt
        </div>
    )
}

export default Prosjekt;
