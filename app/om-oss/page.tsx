"use client";

import { useState, useEffect } from "react";
import Aboutusdisplay from "@/components/aboutusdisplay";
import { createClient } from "@/utils/supabase/client"; // NB: bruk `client` her!
import { TPMember } from "@/app/global"; // eller der du definerer den


export default function About_us() {
  const [tpmembers, setTpmembers] = useState<TPMember[]>([]);
  const [selectedView, setSelectedView] = useState("OmOss");

  

  const imageMap: Record<string, string> = {
    OmOss: "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us/Generelt.png",
    Medarbeidere: "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us/Brukbart%20julekort%202.JPG",
    Partnere: "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us/Partnere.JPG",
    Linjeforeninger: "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us/Linjeforeninger.JPG",
    Prospective: "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us/Prospective.JPG",
  };

  const imageUrl = imageMap[selectedView] || imageMap["OmOss"];

  // Hent data fra Supabase på klienten
  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient();
      const { data, error } = await supabase.from("TPMember").select("*");
      if (data) setTpmembers(data);
      if (error) console.error(error.message);
    };

    fetchData();
  }, []);

  return (
    <div className="w-full min-h-screen flex flex-col">
      {/* Hero-bilde */}
      <div className="relative w-full h-[75vh] -mt-16 overflow-hidden">
        <img
          src={imageUrl}
          alt="Hero-bilde"
          className="w-full h-full object-cover object-[0%_00%]"
        />
      </div>

      {/* Innhold */}
      <div className="flex flex-col p-6 space-y-6 bg-white">
        <Aboutusdisplay
          tpmembers={tpmembers}
          url={imageUrl}
          currentView={selectedView}
          setCurrentView={setSelectedView}
        />
      </div>
    </div>
  );
}
