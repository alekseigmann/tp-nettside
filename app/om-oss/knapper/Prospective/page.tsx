"use client";

import { useEffect, useState } from "react";

export default function Prospective() {
  const [currentIndex, setCurrentIndex] = useState(0); // For å holde styr på hvilket bilde som er synlig
  const [mousePosition, setMousePosition] = useState({ x: 50, y: 50 }); // For å håndtere musens posisjon

  // Bruk de direkte URL-ene som du tidligere har vist
  const imageUrlsStatic = [
    "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us/Generelt.png",
    "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us/Brukbart%20julekort%202.JPG",
    "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us/Partnere.JPG",
    "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us/Linjeforeninger.JPG",
    "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us/Prospective.JPG",
  ];

  const handleMouseMove = (e: React.MouseEvent) => {
    const x = (e.clientX / window.innerWidth) * 100; // Beregn horisontal bevegelse
    const y = (e.clientY / window.innerHeight) * 100; // Beregn vertikal bevegelse
    setMousePosition({ x, y });
  };

  const handlePrev = () => {
    setCurrentIndex((prevIndex) => (prevIndex === 0 ? imageUrlsStatic.length - 1 : prevIndex - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prevIndex) => (prevIndex === imageUrlsStatic.length - 1 ? 0 : prevIndex + 1));
  };

  return (
    <div
      className="bg-tpBlue text-white m-10 p-4"
      onMouseMove={handleMouseMove} // Musens bevegelse
    >
      <h1 className="text-4xl mb-4 text-center">Prospective 2024</h1>

      {/* Top section with image and text */}
      <div className="flex items-start justify-between mb-8">
        {/* Text on the left */}
        <div className="w-1/2 pr-10">
          <h2 className="text-2xl mb-4">Prospective - våre karrieredager</h2>
          <p className="text-lg mb-4">
            Prospective er Teknologiportens karrieredager. De arrangeres i februar hvert år.
          </p>
          <p className="text-lg mb-4">
            Prospective legger til rette for at studentene skal komme i kontakt med relevant næringsliv. Karrieredagene vil blant annet bestå av stands og foredrag, og det hele avsluttes med en storslått bankett!
          </p>
          <p className="text-lg mb-4">
            Vi gleder oss til å se deg under neste Prospective! Dersom du skulle ha noen spørsmål som bedrift eller student, kan du ta kontakt med prosjektleder.
          </p>
        </div>

        {/* Image on the right */}
        <div className="w-1/2 relative">
          <img
            src="https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us/Brukbart%20julekort%202.JPG"
            alt="Prospective image"
            className="rounded-xl w-full object-cover"
          />

          {/* Vertical navigation arrows */}
         
        </div>
      </div>

      {/* Image Carousel below the text */}
      <div className="relative w-full mb-8">
        <div className="flex justify-center">
          {imageUrlsStatic.length > 0 ? (
            <div
              className="overflow-hidden"
              style={{
                objectPosition: `${mousePosition.x}% ${mousePosition.y}%`, // Dynamisk bildeposisjon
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

        {/* Navigation buttons */}
        <div className="flex justify-between mt-4 px-6">
        <button
            onClick={handlePrev}
            className="absolute top-1/2 left-0 transform -translate-y-1/2 p-4 bg-gray-700 text-white rounded-full"
          >
            &#8592;
          </button>
          <button
            onClick={handleNext}
            className="absolute top-1/2 right-0 transform -translate-y-1/2 p-4 bg-gray-700 text-white rounded-full"
          >
            &#8594;
          </button>
          
        </div>
      </div>

      <p>
        Prospective er Teknologiportens karrieredager. De arrangeres i februar hvert år og neste Prospective er 6. - 8. februar 2024.
      </p>
      <p>
        Karrieredagene består av stands, foredrag – og avsluttes med en storslått bankett!
      </p>
      <p>
        Vi gleder oss til å se deg 6.–8. februar! Kontakt Synne-Marie ved spørsmål.
      </p>
    </div>
  );
}
