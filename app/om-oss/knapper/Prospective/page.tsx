"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

export default function Prospective() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);

  useEffect(() => {
    const supabase = createClient();
    const bucket = "images";
    const filePath = "about_us_prospective/brukbart.JPG"; // juster dette om du vil vise en annen

    const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
    setImageUrl(data.publicUrl);
  }, []);

  return (
    <div className="bg-tpBlue text-white m-10 p-4">
      <h1 className="text-4xl mb-4 text-center">Prospective 2024</h1>

      <div className="flex justify-center mb-8">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt="Prospective"
            className="rounded-xl max-h-96 w-auto object-cover"
          />
        ) : (
          <p>Laster bilde...</p>
        )}
      </div>

      <p>
        Prospective er Teknologiportens karrieredager. De arrangeres i februar hvert år og
        neste Prospective er 6. - 8. februar 2024.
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
