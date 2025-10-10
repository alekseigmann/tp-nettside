"use client";

import { useEffect, useState } from "react";
import type { TPMember } from "@/app/global";
import { createClient } from "@/utils/supabase/client";

type Props = {
  tpmembers?: TPMember[];
};

type ProjectLeader = {
  name: string | null;
  role: string | null;
  phone: string | null;
  tpMail: string | null;
  pictureUrl: string | null;
};

const toProjectLeader = (member?: TPMember | null): ProjectLeader | null => {
  if (!member) {
    return null;
  }

  return {
    name: member.name ?? null,
    role: member.position ?? null,
    phone: member.phone ? member.phone.toString() : null,
    tpMail: member.tp_mail ?? null,
    pictureUrl: member.picture_url ?? null,
  } satisfies ProjectLeader;
};

export default function Prospective({ tpmembers = [] }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mousePosition, setMousePosition] = useState({ x: 50, y: 50 });
  const [projectBoss, setProjectBoss] = useState<ProjectLeader | null>(() =>
    toProjectLeader(
      tpmembers.find(
        (member) => member.position?.toLowerCase() === "prosjektsjef"
      )
    )
  );

  useEffect(() => {
    const fetchProjectLeader = async () => {
      try {
        const supabase = createClient();
        const { data, error } = await supabase
          .from("internal_roles")
          .select(
            "role, phone_number, tp_mail, Student:student_id (firstname, surname, profile_image_url)"
          )
          .eq("role", "Prosjektsjef")
          .limit(1)
          .maybeSingle();

        if (error) {
          console.error(
            "Kunne ikke hente Prosjektsjef fra internal_roles",
            error
          );
          setProjectBoss(
            toProjectLeader(
              tpmembers.find(
                (member) => member.position?.toLowerCase() === "prosjektsjef"
              )
            )
          );
          return;
        }

        if (!data) {
          setProjectBoss(
            toProjectLeader(
              tpmembers.find(
                (member) => member.position?.toLowerCase() === "prosjektsjef"
              )
            )
          );
          return;
        }

        const student = Array.isArray(data.Student)
          ? (data.Student[0] ?? null)
          : (data.Student ?? null);

        const fullName = [student?.firstname, student?.surname]
          .filter(Boolean)
          .join(" ")
          .trim();

        setProjectBoss({
          name: fullName.length > 0 ? fullName : (data.role ?? "Prosjektsjef"),
          role: data.role ?? "Prosjektsjef",
          phone: data.phone_number ?? null,
          tpMail: data.tp_mail ?? null,
          pictureUrl: student?.profile_image_url ?? null,
        });
      } catch (err) {
        console.error("Feil ved henting av Prosjektsjef", err);
        setProjectBoss(
          toProjectLeader(
            tpmembers.find(
              (member) => member.position?.toLowerCase() === "prosjektsjef"
            )
          )
        );
      }
    };

    fetchProjectLeader();
  }, [tpmembers]);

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

  return (
    <div className="bg-tpBg text-black m-10 p-4" onMouseMove={handleMouseMove}>
      <h1 className="text-4xl font-bold mb-4 text-center">
        <strong>Prospective 2026</strong>
      </h1>

      {/* Top section with text and image side by side */}
      <div className="flex flex-col lg:flex-row justify-between gap-8 mb-8">
        {/* Text content – 2/3 */}
        <div className="lg:w-2/3 w-full space-y-4">
          <h2 className="text-[1.5rem]">Prospective - våre karrieredager</h2>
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
          {projectBoss ? (
            <div className="flex w-full max-w-[220px] flex-col items-center text-black">
              <img
                src={projectBoss.pictureUrl ?? "/icons/USERicon.png"}
                alt={projectBoss.name ?? "Prosjektsjef"}
                className="mb-4 w-full max-w-[220px] rounded-md object-cover aspect-[3/4]"
              />
              <div className="text-center">
                <h2 className="text-lg font-semibold">
                  {projectBoss.name ?? "Prosjektsjef"}
                </h2>
                <p className="text-sm text-gray-600">
                  {projectBoss.role ?? "Prosjektsjef"}
                </p>
                <p className="text-sm text-gray-600">
                  {projectBoss.phone ?? "Telefonnummer mangler"}
                </p>
                {projectBoss.tpMail ? (
                  <a
                    href={`mailto:${projectBoss.tpMail}`}
                    className="text-sm text-blue-600 underline"
                  >
                    Epost
                  </a>
                ) : (
                  <span className="text-sm text-gray-500">
                    E-post ikke tilgjengelig
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="flex w-full max-w-[220px] flex-col items-center text-black">
              <img
                src="/icons/USERicon.png"
                alt="Prosjektsjef annonseres snart"
                className="mb-4 w-full max-w-[220px] rounded-md object-cover aspect-[3/4]"
              />
              <div className="text-center">
                <h2 className="text-lg font-semibold">
                  Ingen prosjektsjef funnet
                </h2>
                <p className="text-sm text-gray-600">
                  Vi oppdaterer informasjonen fortløpende.
                </p>
              </div>
            </div>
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
        Prospective arrangeres 3. – 5. februar 2026. Karrieredagene består av
        stands, foredrag og avsluttes med bankett!
      </p>
      <p className="text-lg">
        Vi gleder oss til å se deg – kontakt med {projectBoss?.name ?? "Ukjent"}{" "}
        ved spørsmål.
      </p>
    </div>
  );
}
