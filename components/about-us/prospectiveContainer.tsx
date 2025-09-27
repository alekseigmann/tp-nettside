"use client";

import { useState } from "react";
import type { TPMember } from "@/app/global";

type Props = {
  tpmembers?: TPMember[];
};

export default function Prospective({ tpmembers = [] }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mousePosition, setMousePosition] = useState({ x: 50, y: 50 });

  const imageUrlsStatic = [
    "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us_prospective/about_prospective1.JPG",
    "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us_prospective/about_prospective2.JPG",
    "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us_prospective/about_prospective3.JPG",
    "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us_prospective/about_prospective4.JPG",
    "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us_prospective/about_prospective5.JPG",
    "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us_prospective/about_prospective6.JPG",
  ];

  const handleMouseMove = (e: React.MouseEvent) => {
    const x = (e.clientX / window.innerWidth) * 100;
    const y = (e.clientY / window.innerHeight) * 100;
    setMousePosition({ x, y });
  };

  const handlePrev = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === 0 ? imageUrlsStatic.length - 1 : prevIndex - 1
    );
  };

  const handleNext = () => {
    setCurrentIndex((prevIndex) =>
      prevIndex === imageUrlsStatic.length - 1 ? 0 : prevIndex + 1
    );
  };

  const projectBoss = tpmembers.find(
    (member) => member.position?.toLowerCase() === "it-sjef"
  );

  return (
    <div className="bg-tpBg text-black m-10 p-4" onMouseMove={handleMouseMove}>
      <h1 className="text-4xl mb-4 text-center">Prospective 2024</h1>

      {/* Top section with text and image side by side */}
      <div className="flex flex-col lg:flex-row justify-between gap-8 mb-8">
        {/* Text content – 2/3 */}
        <div className="lg:w-2/3 w-full space-y-4">
          <h2 className="text-2xl">Prospective - våre karrieredager</h2>
          <p className="text-lg">
            Prospective er Teknologiportens karrieredager. De arrangeres i
            februar hvert år.
          </p>
          <p className="text-lg">
            Prospective legger til rette for at studentene skal komme i kontakt
            med relevant næringsliv. Karrieredagene vil blant annet bestå av
            stands og foredrag, og det hele avsluttes med en storslått bankett!
            Til Prospective inviterer vi de mest aktuelle bedriftene, og det er
            en gyllen mulighet for deg som student å komme i kontakt med
            relevante bedrifter.
          </p>
          <p className="text-lg">
            Vi gleder oss til å se deg under neste Prospective! Dersom du skulle
            ha noen spørsmål som bedrift eller student så kan du ta kontakt med
            prosjektleder,{" "}
            <span className="font-semibold">
              {projectBoss?.name ?? "Ukjent"}
            </span>
            .
          </p>
        </div>

        {/* IT-sjef bilde og info – 1/3 */}
        <div className="lg:w-1/3 w-full flex flex-col items-center justify-start">
          {" "}
          {projectBoss ? (
            <div className="flex flex-col items-center text-balck max-w-xs">
              <img
                src={projectBoss.picture_url ?? "/default-image.jpg"}
                alt={projectBoss.name ?? "Prosjektleder"}
                className="rounded-md w-full object-cover aspect-[3/4] mb-4"
              />
              <div className="text-center">
                <h2 className="text-lg font-semibold">{projectBoss.name}</h2>
                <p className="text-sm text-gray-600">{projectBoss.position}</p>
                <p className="text-sm text-gray-600">
                  {projectBoss.phone ?? "Telefonnummer mangler"}
                </p>
                <a
                  href={`mailto:${projectBoss.tp_mail}`}
                  className="text-sm text-blue-600 underline"
                >
                  Epost
                </a>
              </div>
            </div>
          ) : (
            <p className="text-white">Ingen prosjektleder funnet.</p>
          )}
        </div>
      </div>

      {/* Image carousel */}
      <div className="relative w-full mb-8">
        <div className="flex justify-center">
          {imageUrlsStatic.length > 0 ? (
            <div
              className="overflow-hidden"
              style={{
                objectPosition: `${mousePosition.x}% ${mousePosition.y}%`,
              }}
            >
              <img
                src={imageUrlsStatic[currentIndex]}
                alt={`Bilde ${currentIndex + 1}`}
                className="rounded-xl max-h-96 w-auto object-cover"
              />
            </div>
          ) : (
            <p>Laster bilde...</p>
          )}
        </div>

        {/* Navigation arrows */}
        <div className="flex justify-between mt-4 px-6">
          <button
            onClick={handlePrev}
            className="absolute top-1/2 left-0 transform -translate-y-1/2 p-4 bg-tpBlue text-white rounded-full"
          >
            &#8592;
          </button>
          <button
            onClick={handleNext}
            className="absolute top-1/2 right-0 transform -translate-y-1/2 p-4 bg-tpBlue text-white rounded-full"
          >
            &#8594;
          </button>
        </div>
      </div>

      {/* Footer text */}
      <p className="text-lg">
        Prospective arrangeres 6. – 8. februar 2024. Karrieredagene består av
        stands, foredrag og avsluttes med bankett!
      </p>
      <p className="text-lg">
        Vi gleder oss til å se deg – kontakt med {projectBoss?.name ?? "Ukjent"}{" "}
        ved spørsmål.
      </p>
    </div>
  );
}
