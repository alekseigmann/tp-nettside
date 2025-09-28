"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import useSupportcase from "@/hooks/useSupportcase";
import { createClient } from "@/utils/supabase/client";
import type { User } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { trpc } from "@/server/api/trpc/client";

export default function ContactFormPage() {
  const {
    user: currentUser,
    isLoading: isAuthLoading,
    error: authError,
  } = useAuth();
  const sendEmail = trpc.email.sendresponsereceived.useMutation();
  const router = useRouter();

  const { sendInquiry, success, error } = useSupportcase();
  const [casetype, setCasetype] = useState("");
  const [inquiry, setInquiry] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await sendInquiry({ casetype, inquiry, student: currentUser?.id || "" });
      await sendEmail.mutateAsync({
        to: currentUser?.email || "",
        subject: `Vi har mottatt din support sak: ${casetype}`,
        userName: currentUser?.user_metadata.firstname || "Bruker",
        caseType: casetype,
        inquiry,
      });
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
