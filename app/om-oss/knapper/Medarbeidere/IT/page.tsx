import React from "react";
import { TPMember } from "@/app/global";

type Props = {
  tpmembers?: TPMember[];
};
const IT = ({ tpmembers = [] }: Props) => {
    return (
        <div>
            Halla it
        </div>
    )
}

export default IT;