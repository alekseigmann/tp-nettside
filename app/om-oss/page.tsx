import Aboutusdisplay from "@/components/aboutusdisplay";
import { createClient } from "@/utils/supabase/server";

export default async function About_us() {
  const supabase = createClient();
  const { data, error } = await (await supabase).from("TPMember").select("*");

  if (error) return error.message;

  const imageUrl =
    "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us/Brukbart%20julekort%202.JPG";

  return (
    <div className="w-full min-h-screen flex flex-col">
      {/* Hero-bilde med negativ margin for å komme bak navbar */}
      <div className="relative w-full h-[75vh] -mt-16 overflow-hidden">
        <img
          src={imageUrl}
          alt="Brukbart julekort"
          className="w-full h-full object-cover object-[0%_00%]"
        />
      </div>

      {/* Innhold under bildet */}
      <div className="flex flex-col p-6 space-y-6 bg-white">
        <Aboutusdisplay tpmembers={data} url={imageUrl} />
      </div>
    </div>
  );
}
