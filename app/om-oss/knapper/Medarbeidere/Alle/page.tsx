import React from "react";
import { TPMember } from "@/app/global";

type Props = {
  tpmembers?: TPMember[]; // Gjør den optional for å hindre crash
};

const Alle = ({ tpmembers = [] }: Props) => {
  return (
    <>
      <div>
        <p className="text-4xl font-bold mb-6">Teknologiportens medarbeidere</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 text-black">
        {tpmembers.map((member, index) => (
          <div key={index} className="flex items-center space-x-4">
            <img
              className="w-24 h-32 object-cover rounded-lg"
              src={member.picture_url ?? "/default-image.jpg"}
              alt={member.name ?? "Ukjent navn"}
            />
            <div>
              <h2 className="font-bold text-lg">{member.name}</h2>
              <p className="text-gray-600">{member.position}</p>
              <p className="text-gray-600">{String(member.phone)}</p>
              <a
                href={`mailto:${member.tp_mail}`}
                className="text-blue-500 underline"
              >
                Epost
              </a>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};

export default Alle;
