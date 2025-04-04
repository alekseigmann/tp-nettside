
import React from "react";
import { TPMember } from "@/app/global";

type Props = {
  tpmembers?: TPMember[];
};


const Markedsforing = ({ tpmembers = [] }: Props) => {
    return (
        <div>
            Halla marked
        </div>
    )
}

export default Markedsforing;