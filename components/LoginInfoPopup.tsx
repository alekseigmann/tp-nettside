"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { X, UserPlus, LogIn, Mail, Shield } from "lucide-react";
import Link from "next/link";

export function LoginInfoPopup() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Show popup after a short delay every time
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 relative">
        {/* Close button */}
        <button
          onClick={handleDismiss}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Lukk popup"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="p-6 pb-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-tpBlue/10 p-2 rounded-lg">
              <UserPlus className="h-6 w-6 text-tpBlue" />
            </div>
            <h2 className="text-xl font-bold text-gray-900">
              Bli medlem av Teknologiporten
            </h2>
          </div>
          <p className="text-gray-600 text-sm leading-relaxed">
            Teknologiportens nye nettside krever ny registrering. Er du allerede
            registrert kan du se bort fra dette. Sjekk søppelpost om du ikke
            finner bekreftelsesmailen.
          </p>
        </div>

        {/* Content */}
        <div className="px-6 pb-6">
          <div className="space-y-4">
            {/* Registration info */}
            <div className="bg-blue-50 p-4 rounded-lg">
              <div className="flex items-start gap-3">
                <UserPlus className="h-5 w-5 text-tpBlue mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Ny bruker?
                  </h3>
                  <p className="text-sm text-gray-700 mb-3">
                    Registrer deg med din NTNU-e-post for å få tilgang til alle
                    funksjoner.
                  </p>
                  <Link href="/sign-up">
                    <Button
                      className="w-full bg-tpBlue hover:bg-tpBlue/90 text-white"
                      onClick={handleDismiss}
                    >
                      Registrer deg
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            {/* Login info */}
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-start gap-3">
                <LogIn className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">
                    Har du allerede konto?
                  </h3>
                  <p className="text-sm text-gray-700 mb-3">
                    Logg inn med din eksisterende konto for å fortsette der du
                    slapp.
                  </p>
                  <Link href="/sign-in">
                    <Button
                      variant="outline"
                      className="w-full border-green-600 text-green-600 hover:bg-green-50"
                      onClick={handleDismiss}
                    >
                      Logg inn
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            {/* Requirements */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 text-gray-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">
                    Krav for registrering
                  </h3>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-gray-500" />
                      NTNU-e-post (@stud.ntnu.no eller @ntnu.no)
                    </li>
                    <li className="flex items-center gap-2">
                      <UserPlus className="h-4 w-4 text-gray-500" />
                      Student ved NTNU
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 rounded-b-lg">
          <p className="text-xs text-gray-500 text-center">
            Du kan alltid finne disse lenkene i navigasjonsmenyen øverst på
            siden.
          </p>
        </div>
      </div>
    </div>
  );
}
