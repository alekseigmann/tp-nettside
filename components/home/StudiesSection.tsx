import Link from "next/link";

interface Studies {
  name: string;
  logo: string;
  url: string;
}

interface StudiesSectionProps {
  studies: Studies[];
}

export function StudiesSection({ studies }: StudiesSectionProps) {
  return (
    <section className="pt-4 pb-8 md:pt-6 md:pb-12 bg-transparent">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-semibold text-tpBlue mb-4">
            Linjeforeningene vi representerer
          </h2>
        </div>
        <div className="flex flex-wrap justify-center gap-8 md:gap-12 mb-6">
          {studies.slice(0, 4).map((study) => (
            <Link
              key={study.name}
              href={study.url}
              className="flex items-center justify-center h-20 md:h-24 p-3 rounded-md hover:bg-tpBg transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src={study.logo}
                alt={`${study.name} Logo`}
                className="h-16 md:h-20 w-auto mx-auto"
              />
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-8 md:gap-12">
          {studies.slice(4, 7).map((study) => (
            <Link
              key={study.name}
              href={study.url}
              className="flex items-center justify-center h-20 md:h-24 p-3 rounded-md hover:bg-tpBg transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src={study.logo}
                alt={`${study.name} Logo`}
                className="h-16 md:h-20 w-auto mx-auto"
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
