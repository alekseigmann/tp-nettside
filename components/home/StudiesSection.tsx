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
    <section className="py-16 md:py-24 bg-transparent">
      <div className="container w-screen grid grid-col mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-semi text-tpBlue mb-4">
            Linjeforeningene vi representerer
          </h2>
        </div>
        <div className="flex flex-wrap justify-center my-10 gap-20">
          {studies.slice(0, 4).map((study) => (
            <Link
              key={study.name}
              href={study.url}
              className="flex items-center justify-center h-24 p-4 rounded-md hover:bg-tpBg transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src={study.logo}
                alt={`${study.name} Logo`}
                className="h-24 w-auto mx-auto"
              />
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap justify-center gap-20 mt-10">
          {studies.slice(4, 7).map((study) => (
            <Link
              key={study.name}
              href={study.url}
              className="flex items-center justify-center h-24 p-4 rounded-md hover:bg-tpBg transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src={study.logo}
                alt={`${study.name} Logo`}
                className="h-24 w-auto mx-auto"
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
