import { useState } from "react";
import { TPMember } from "@/app/global";

type coworkerDisplayProps = {
  tpMemers: TPMember[];
  type: string;
};

export default function CoworkerDisplay({
  tpMemers,
  type,
}: coworkerDisplayProps) {
  const imageUrl =
    "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/subgroup/";

  const [loadedImages, setLoadedImages] = useState<number[]>([]);

  const handleImageLoad = (index: number) => {
    setLoadedImages((prev) => [...prev, index]);
  };

  return (
    <div className="flex flex-col items-center justify-center w-full">
      {type === "Medarbeidere" ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {tpMemers.map((member, index) => {
            const isLoaded = loadedImages.includes(index);
            return (
              <div key={index} className="flex items-center space-x-4">
                {!isLoaded && (
                  <div className="w-24 h-32 bg-gray-200 animate-pulse rounded-lg" />
                )}
                <img
                  src={member.picture_url ?? "/default-image.jpg"}
                  alt={member.name ?? "Ukjent navn"}
                  className={`w-24 h-32 object-cover rounded-lg transition-opacity duration-300 ${
                    isLoaded ? "opacity-100" : "opacity-0 absolute"
                  }`}
                  onLoad={() => handleImageLoad(index)}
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
            );
          })}
        </div>
      ) : (
        <div className="relative w-full h-[70vh]">
          <img
            src={`${imageUrl}${type.toLowerCase()}`}
            alt={`Brukbart julekort for ${type}`}
            className="w-full h-full object-cover rounded-lg transition-opacity duration-500 opacity-0"
            onLoad={(e) => {
              (e.target as HTMLImageElement).style.opacity = "1";
            }}
            style={{ objectPosition: "50% 15%" }}
          />
        </div>
      )}
    </div>
  );
}
