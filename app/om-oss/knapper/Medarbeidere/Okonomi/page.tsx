
import React from "react";
import { TPMember } from "@/app/global";

type Props = {
  tpmembers?: TPMember[];
};


const Okonomi = ({ tpmembers = [] }: Props) => {
    return (
        <div>
            Halla øko
        </div>
    )
}

export default Okonomi;
