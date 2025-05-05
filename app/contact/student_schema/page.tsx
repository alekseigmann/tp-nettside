'use client';

import { useAuth } from '@/hooks/useAuth';
import useSupportcase from '@/hooks/useSupportcase';
import { createClient } from '@/utils/supabase/client';
import { User } from '@supabase/supabase-js';
import { get, set } from 'lodash';
import { useRouter } from 'next/navigation';
import { ref } from 'process';
import { use, useEffect, useState } from 'react';
import { getUserData } from "@/utils/auth-helpers";
import { is } from 'date-fns/locale';
import useEvents from '@/hooks/useEvents';


export default function ContactFormPage() {
  const supabase = createClient();
  const { sendInquiry, success, error } = useSupportcase();
  const router = useRouter();
  const { user, isLoading, error:usererror} = useAuth();
  // const  [currentUser, setUser] = useState<User | null>(null);
  

  const [casetype, setCasetype] = useState('');
  const [inquiry, setInquiry] = useState('');
  const student = user?.id || '';

  // useEffect(() => {
  //   const getUser = async () => {
  //     try{
  //       const {data:user, error:usererror} = await supabase.auth.getUser();
  //       console.log(user.user)
  //       setUser(user.user);
  //     } catch (error) {
  //       console.error("Error getting user:", error);
  //     }
  //   } 
  //   getUser();
  // }, []);
  

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await sendInquiry({casetype, inquiry, student });
      router.push('/contact');
    } catch (err) {
      // Error is already exposed by the hook
    }
  };



  return (
    <div className="flex flex-col w-full min-h-screen p-4 space-y-4">
      <h1 className="text-2xl font-semibold">Her kan du levere skjemaet</h1>

      <form onSubmit={handleSubmit} className="space-y-4">

        <input
          type="text"
          placeholder="Hva gjelder saken?"
          value={casetype}
          onChange={(e) => setCasetype(e.target.value)}
          className="border p-2 rounded w-full"
          required
        />

        <textarea
          placeholder="Skriv meldingen din her..."
          value={inquiry}
          onChange={(e) => setInquiry(e.target.value)}
          className="border p-2 rounded w-full h-32"
          required
        />

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
        >
          {/* {loading ? 'Sender...' : 'Send henvendelse'} */}
          Send Henvendelse
        </button>


        {success && <p className="text-green-600">Henvendelsen er sendt!</p>}
        {error && <p className="text-red-600">Feil: {error}</p>}
      </form>
    </div>
  );
}