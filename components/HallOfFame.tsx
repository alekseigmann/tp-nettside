"use client";
import { useState } from "react";

const hallOfFameData = {
  2023: [
    "Ron Felix Winther Nilsen",
    "Helene Wiik",
    "Michelle Sofie Grottenberg Gjølberg",
    "Anna Jæger Pasandideh",
    "Birk Jonathan Ramstad",
    "Imran Grabovac",
    "Oskar Voldsund",
  ],
  2022: [
    "Valdemar Børresen",
    "Nicolai Lossius Nossum",
    "Marie Bratland",
    "Michelle Sofie Grottenberg Gjølberg",
    "Ron Felix Winther Nilsen",
    "Felicia Semb",
    "Helene Wiik",
  ],
};

export default function HallOfFame() {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="text-white text-center space-y-4">
      <button
        onClick={() => setIsVisible(!isVisible)}
        className="bg-white text-black px-4 py-2 rounded shadow hover:bg-gray-200"
      >
        {isVisible ? "Skjul Hall of Fame" : "Vis Hall of Fame"}
      </button>

      {isVisible && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {Object.entries(hallOfFameData)
            .sort((a, b) => Number(b[0]) - Number(a[0]))
            .map(([year, names]) => (
              <div key={year}>
                <h3 className="text-lg font-bold mb-2">{year}</h3>
                <ul className="space-y-1">
                  {names.map((name) => (
                    <li key={name}>{name}</li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}