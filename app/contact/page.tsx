import ContactDisplay from "@/components/ContactDisplay";
import { getUserData } from "@/utils/auth-helpers";

export default async function ContactPage() {

  const { user } = await getUserData()


  return (
    <div className="flex flex-col w-full min-h-screen">
      
      <div className="relative z-[10] flex justify-center items-center">
        <img
          className="flex"
          src="./pagecontent/contact.png"
          alt=""
        />
        <h1 className="absolute text-header top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white font-bold">
            Kontakt oss
          </h1>
      </div>

      <ContactDisplay user={user || null} />
    </div>
  );
}