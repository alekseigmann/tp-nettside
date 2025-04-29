'use client';

import useContact from '@/hooks/useContact';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function ContactFormPage() {
  const { sendInquiry, success, error } = useContact();
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [casetype, setCasetype] = useState('');
  const [inquiry, setInquiry] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await sendInquiry({ email, casetype, inquiry });
      router.push('/');
    } catch (err) {
      // Error is already exposed by the hook
    }
  };

  return (
    <div className="flex flex-col w-full min-h-screen p-4 space-y-4">
      <h1 className="text-2xl font-semibold">Her kan du levere skjemaet</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          placeholder="Din e-post"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="border p-2 rounded w-full"
          required
        />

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