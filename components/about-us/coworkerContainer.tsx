import { useEffect, useMemo, useState } from "react";
import type { InternalRoleMember } from "@/app/global";

type CoworkerContainerProps = {
  members: InternalRoleMember[];
  loading?: boolean;
  groupImageUrl?: string;
  groupName?: string;
};

const placeholderKeys = Array.from(
  { length: 8 },
  (_, index) => `placeholder-${index}`
);

const GROUP_COPY: Record<string, { title: string; description?: string }> = {
  Alle: {
    title: "Teknologiportens medarbeidere",
  },
  Styret: {
    title: "Styret",
    description:
      "I styret sitter Teknologiportens leder, nestleder og personalansvarlig, samt seks undergruppeledere. Hovedoppgaven til styret er å sørge for den daglige driften av organisasjonen.",
  },
  IT: {
    title: "IT",
    description:
      "Som IT-utvikler jobber du kontinuerlig med drift og utvikling av Teknologiportens nettside, app og tekniske systemer. Stillingen er en ypperlig sjanse til å få praktisk erfaring med MVC-rammeverket Django, Python, JavaScript, og andre programmeringsspråk.",
  },
  Økonomi: {
    title: "Økonomi",
    description:
      "Som økonomimedarbeider vil du lære hvordan økonomien i en ekte organisasjon går rundt. Hovedoppgavene innebærer fakturering, regnskapsføring og bokføring. Vi er også i løpende kontakt med resten av Teknologiporten for å svare på spørsmål som omhandler det økonomiske.",
  },
  Prosjekt: {
    title: "Prosjekt",
    description:
      "Prosjektgruppen jobber med å utvikle og gjennomføre Teknologiportens større karrierearrangementer. Dersom bedrifter ønsker å gjennomføre et nytenkende og større arrangement, er det prosjektgruppens oppgave å levere de kreative ideene. I tillegg har prosjektgruppen som mål å fremme et samfunnsansvar blant studentene på NTNU og næringslivet.",
  },
  Næringsliv: {
    title: "Salg",
    description:
      "Salgsgruppen sin hovedoppgave er å kontakte bedrifter for å selge inn bedriftspresentasjoner med Teknologiporten.",
  },
  Planlegging: {
    title: "Planlegging",
    description:
      "Planleggingsgruppen har hovedansvar for planlegging og utførelse av bedriftspresentasjoner.",
  },
  Markedsføring: {
    title: "Markedsføring",
    description:
      "Markedsføringsgruppen jobber med å synliggjøre Teknologiporten blant studentene på campus. Vi ønsker å fremheve vår grafiske profil, samt å fremme arrangementene våre til studentene ved NTNU. Dette gjør vi både på sosiale medier og på campus. Som markedsføringsmedarbeider har du stor kreativ frihet, slik at du kan gjennomføre prosjekter og stunt du brenner for.",
  },
};

export default function CoworkerContainer({
  members,
  loading = false,
  groupImageUrl,
  groupName,
}: CoworkerContainerProps) {
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());
  const [groupImageLoaded, setGroupImageLoaded] = useState(false);
  const copyKey = groupName ?? "Alle";

  useEffect(() => {
    if (groupImageUrl) {
      setGroupImageLoaded(false);
    }
  }, [groupImageUrl]);

  const cards = useMemo(() => {
    if (loading) {
      return placeholderKeys.map((key) => (
        <div
          key={key}
          className="flex flex-col items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2 pb-3 pt-2 shadow-sm"
        >
          <div className="h-40 w-32 animate-pulse rounded-lg bg-gray-200" />
          <div className="h-3.5 w-24 animate-pulse rounded bg-gray-200" />
          <div className="h-3 w-20 animate-pulse rounded bg-gray-200" />
          <div className="h-3 w-16 animate-pulse rounded bg-gray-200" />
        </div>
      ));
    }

    if (!members.length) {
      return [
        <div
          key="empty"
          className="col-span-full flex flex-col items-center rounded-lg border border-dashed border-gray-300 bg-white p-12 text-center text-gray-600"
        >
          Ingen medlemmer funnet for dette filteret.
        </div>,
      ];
    }

    const formatRoleLabel = (role: string | null) => {
      if (!role) {
        return "Rolle mangler";
      }

      const overrides: Record<string, string> = {
        IT: "IT-medarbeider",
        "IT-sjef": "IT-sjef",
        Næringslivssjef: "Næringslivssjef",
        Bedriftsjef: "Bedriftssjef",
        Bedrift: "Bedriftskontakt",
        Salg: "Bedriftskontakt",
        Økonomi: "Økonomimedarbeider",
        Økonomiansvarlig: "Økonomiansvarlig",
        Prosjekt: "Prosjekt-medarbeider",
        Prosjektsjef: "Prosjektsjef",
        MF: "Markedsføring",
        Markedsføringssjef: "Markedsføringssjef",
        "HR-sjef": "HR-sjef",
      };

      return overrides[role] ?? role;
    };

    return members.map((member) => {
      const memberId = member.studentId;
      const fullName =
        [member.firstname, member.surname].filter(Boolean).join(" ") ||
        "Ukjent navn";
      const email = member.email ?? null;
      const phone = member.phone ?? null;
      const roleLabel = formatRoleLabel(member.role);
      const isImageLoaded = loadedImages.has(memberId);

      return (
        <article
          key={memberId}
          className="flex w-full max-w-[220px] flex-col items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2 pb-3 pt-2.5 text-center shadow-sm"
        >
          {!isImageLoaded && (
            <div className="h-40 w-32 animate-pulse rounded-lg bg-gray-200" />
          )}
          <img
            src={member.profileImageUrl ?? "/icons/USERicon.png"}
            alt={fullName}
            className={`h-40 w-32 rounded-lg object-cover transition-opacity duration-300 ${
              isImageLoaded ? "opacity-100" : "opacity-0"
            }`}
            onLoad={() => {
              setLoadedImages((prev) => {
                const next = new Set(prev);
                next.add(memberId);
                return next;
              });
            }}
            loading="lazy"
          />
          <div className="flex min-h-[120px] w-full flex-col items-center gap-1 text-xs leading-tight sm:text-sm">
            <h2
              className="flex h-[46px] w-full items-center justify-center px-1 text-center text-sm font-semibold text-gray-900 sm:text-base"
              style={{
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
              title={fullName}
            >
              {fullName}
            </h2>
            <p className="text-gray-600">{roleLabel}</p>
            {phone ? (
              <p className="text-gray-600">{phone}</p>
            ) : (
              <span className="text-[11px] text-gray-500">Telefon mangler</span>
            )}
            {email ? (
              <a
                href={`mailto:${email}`}
                className="text-xs font-medium text-blue-600 underline sm:text-sm"
              >
                Epost
              </a>
            ) : (
              <span className="text-[11px] text-gray-500">E-post mangler</span>
            )}
          </div>
        </article>
      );
    });
  }, [loading, members, loadedImages]);

  return (
    <div className="flex flex-col gap-6">
      {GROUP_COPY[copyKey] && (
        <section className="space-y-1.5 text-left">
          <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            {GROUP_COPY[copyKey].title}
          </h2>
          {GROUP_COPY[copyKey].description ? (
            <p className="max-w-3xl text-sm text-gray-800 sm:text-base">
              {GROUP_COPY[copyKey].description}
            </p>
          ) : null}
        </section>
      )}
      {groupImageUrl && (
        <div className="relative h-[70vh] w-full overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          {!groupImageLoaded && (
            <div className="absolute inset-0 animate-pulse bg-gray-200" />
          )}
          <img
            src={groupImageUrl}
            alt={groupName ? `Bilde av ${groupName}` : "Bilde av undergruppen"}
            className={`h-full w-full object-cover transition-opacity duration-500 ${
              groupImageLoaded ? "opacity-100" : "opacity-0"
            }`}
            onLoad={() => setGroupImageLoaded(true)}
            loading="lazy"
          />
        </div>
      )}
      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {cards}
      </div>
    </div>
  );
}
