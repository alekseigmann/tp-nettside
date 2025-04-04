import Aboutusdisplay from "@/components/aboutusdisplay";
import { createClient } from "@/utils/supabase/server";

export default async function About_us() {
  const supabase = createClient();

  // const { data, error } = await supabase.from("TPMember").select("*");
  //   .from("images")
  //   .getPublicUrl("subgroup");

  // if (error) {
  //   return error.message;
  // }

  // console.log(url);
  const imageUrl =
    "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/about_us/Brukbart%20julekort%202.JPG";

  return (
    <div className="flex w-full min-h-screen flex-col">
      <div className="flex w-full">
        <div className="flex w-full h-[70vh]">
          <img
            src={imageUrl}
            alt="Brukbart julekort"
            className="w-full h-full object-cover"
            style={{ objectPosition: "50% 15%" }}
          />
        </div>
      </div>

      {/* Innhold som er under hero-banneret */}
      <div className="flex flex-1 flex-col p-6 space-y-6 overflow-y-auto">
        <Aboutusdisplay tpmembers={[]} url={imageUrl} />
      </div>
    </div>
  );
}