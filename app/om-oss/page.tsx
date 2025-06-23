"use client";

import { useState, useEffect } from "react";
import Aboutusdisplay from "@/components/about-us/aboutusdDisplay";
import { createClient } from "@/utils/supabase/client";
import { TPMember } from "@/app/global";

export default function About_us() {
  //Denne siden trenger ikke å være en client-side komponent, kan endres i senere tid når 
  const [tpmembers, setTpmembers] = useState<TPMember[]>([]);
  const [selectedView, setSelectedView] = useState("OmOss");
  const [loading, setLoading] = useState(true);

  const imageMap: Record<string, string> = {
    OmOss:
      "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us/Generelt.png",
    Medarbeidere:
      "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us/Brukbart%20julekort%202.JPG",
    Partnere:
      "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us/Partnere.JPG",
    Linjeforeninger:
      "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us/Linjeforeninger.JPG",
    Prospective:
      "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us/Prospective.JPG",
  };

  const imageUrl = imageMap[selectedView] || imageMap["OmOss"];

  // Definer crop-klasse for hvert bilde
  const cropMap: Record<string, string> = {
    OmOss: "object-[30%_40%]",
    Medarbeidere: "object-[20%_5%]",
    Partnere: "object-[50%30%]",
    Linjeforeninger: "object-[50%_20%]",
    Prospective: "object-[30%_50%]",
  };

  // Hent crop-klass basert på selectedView
  const cropClass = cropMap[selectedView] || "object-center"; // Fallback hvis noe går galt

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient();
      const { data, error } = await supabase.from("TPMember").select("*");
      if (data) {
        setTpmembers(data);
        setLoading(false);
      } else if (error) console.error(error.message);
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
          className={`w-full h-full object-cover ${cropClass} transition-all duration-500`}
        />
      </div>

      {/* Innhold */}
      <div className="flex flex-col p-6 space-y-6 bg-tpBg">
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
