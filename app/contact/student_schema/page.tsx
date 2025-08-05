"use client";

import { Button } from "@/components/ui/button";
import useSupportcase from "@/hooks/useSupportcase";
import { createClient } from "@/utils/supabase/client";
import { User } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useEffect, useState } from "react";

export default function ContactFormPage() {
  const { sendInquiry, success, error } = useSupportcase();
  const router = useRouter();
  const [currentUser, setUser] = useState<User | null>(null);
  const [currentUser, setUser] = useState<User | null>(null);
  const [casetype, setCasetype] = useState("");
  const [inquiry, setInquiry] = useState("");
  const student = currentUser?.id || "";

  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      try {
        const { data: user, error: usererror } = await supabase.auth.getUser();
        setUser(user.user);
      } catch (error) {
        console.error("Error getting user:", error);
      }
    };
    };
    getUser();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await sendInquiry({ casetype, inquiry, student });
      router.push("/contact");
    } catch (err) {}
  };

  return (
    <div className="bg-[#f4f4f4] min-h-screen py-10 px-4 md:px-20">
      <div className="bg-white rounded-xl shadow p-6 max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-6">Ny Supportsak</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label
              htmlFor="type"
              className="block font-medium text-gray-700 mb-2"
            >
              Type
            </label>
            <select
              id="type"
              value={casetype}
              onChange={(e) => setCasetype(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2"
              required
            >
              <option value="" disabled>
                Velg type...
              </option>
              <option value="Finner ikke linjen min">
                Finner ikke linjen min
              </option>
              <option value="Problem med nettsiden">
                Problem med nettsiden
              </option>
              <option value="Prikk">Prikk</option>
              <option value="Jeg er registrert med feil linje">
                Jeg er registrert med feil linje
              </option>
              <option value="Åpne studievalg">Åpne studievalg</option>
              <option value="Annet">Annet</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="inquiry"
              className="block font-medium text-gray-700 mb-2"
            >
              Henvendelse
            </label>
            <textarea
              id="inquiry"
              value={inquiry}
              onChange={(e) => setInquiry(e.target.value)}
              placeholder="Skriv meldingen din her..."
              className="w-full border border-gray-300 rounded px-3 py-2 h-32"
              required
            />
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              className="bg-tpBlue text-white font-medium px-5 py-2 rounded"
            >
              Send henvendelse
            </Button>
          </div>

          {success && <p className="text-green-600">Henvendelsen er sendt!</p>}
          {error && <p className="text-red-600">Feil: {error}</p>}
        </form>
      </div>
    </div>
  );
}
