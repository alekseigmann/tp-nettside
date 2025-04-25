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
        <h1 className="absolute text-white text-3xl font-bold">Kontakt oss</h1>
      </div>

      <ContactDisplay user={user || null} />
    </div>
  );
}