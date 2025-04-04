import React from "react";
import { TPMember } from "@/app/global";

type Props = {
  tpmembers?: TPMember[];
};
const Naeringsliv = ({ tpmembers = [] }: Props) => {
    return (
        <div>
            Halla nørdingsliv
        </div>
    )
}

export default Naeringsliv;
