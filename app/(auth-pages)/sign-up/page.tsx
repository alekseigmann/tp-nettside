"use client";

import { signUpAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import Image from "next/image";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import useGroups from "@/hooks/useGroups";
import { toast } from "sonner";
import { ReloadIcon } from "@radix-ui/react-icons";

export default function SignUp() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const successParam = searchParams.get("success");
  const [isLoading, setIsLoading] = useState(false);

  const [emailUsername, setEmailUsername] = useState("");
  const [emailSuffix, setEmailSuffix] = useState("@ntnu.no");
  const [showCustomEmail, setShowCustomEmail] = useState(false);
  const [customEmail, setCustomEmail] = useState("");

  const [selectedProgram, setSelectedProgram] = useState<number | null>(null);
  const [selectedSpecialization, setSelectedSpecialization] = useState<number | null>(null);
  const [hasSpecializations, setHasSpecializations] = useState(false);

  const { getStudyPrograms, getSpecializations } = useGroups();
  const { data: studyPrograms, isLoading: programsLoading } = getStudyPrograms();
  const { data: specializations, isLoading: specializationsLoading } = getSpecializations(selectedProgram || 0);

  useEffect(() => {
    if (specializations && specializations.length > 0) {
      setHasSpecializations(true);
    } else {
      setHasSpecializations(false);
      setSelectedSpecialization(null);
    }
  }, [specializations]);

  useEffect(() => {
    if (errorParam) {
      toast.error(errorParam);
      router.replace("/sign-up");
      setIsLoading(false);
    }
    if (successParam) {
      toast.success(successParam, {
        description: "Din konto vil bli aktivert når du bekrefter e-posten din.",
        duration: 6000,
      });
      router.replace("/");
      setIsLoading(false);
    }
  }, [errorParam, successParam, router]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);

    const formData = new FormData(event.currentTarget);

    const emailValue = showCustomEmail ? customEmail : `${emailUsername}${emailSuffix}`;
    formData.set("email", emailValue);

    await signUpAction(formData);
  };

  return (
    <div className="bg-white p-6 w-full max-w-md">
      <div className="flex justify-center mb-6">
        <Image src="/logo/tp_helmork.png" alt="Teknologiporten" width={300} height={60} priority />
      </div>
      <div className="space-y-1 mb-6">
        <h1 className="text-2xl font-bold text-center text-tpBlue">Registrer deg</h1>
        <p className="text-center text-muted-foreground">
          Har du allerede en konto?{" "}
          <Link className="text-tpBlue font-medium underline hover:text-tpPink" href="/sign-in">
            Logg inn
          </Link>
        </p>
      </div>
      <div>
        <form className="flex flex-col space-y-4" onSubmit={handleSubmit}>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstname">Fornavn</Label>
              <Input id="firstname" name="firstname" type="text" placeholder="Fornavn" className="border-2 border-tpBlue/50 focus:border-tpBlue focus:ring-2 focus:ring-tpBlue/20" required disabled={isLoading} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="surname">Etternavn</Label>
              <Input id="surname" name="surname" type="text" placeholder="Etternavn" className="border-2 border-tpBlue/50 focus:border-tpBlue focus:ring-2 focus:ring-tpBlue/20" required disabled={isLoading} />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">E-post</Label>
            {!showCustomEmail ? (
              <div className="flex">
                <Input
                  id="email"
                  name="email"
                  type="text"
                  placeholder="brukernavn"
                  className="border-2 border-r-0 border-tpBlue/50 rounded-r-none focus:border-tpBlue focus:ring-2 focus:ring-tpBlue/20"
                  required
                  disabled={isLoading}
                  value={emailUsername}
                  onChange={(e) => setEmailUsername(e.target.value)}
                />
                <select
                  className="border-2 border-l-0 border-tpBlue/50 rounded-l-none px-2 focus:outline-none"
                  value={emailSuffix}
                  onChange={(e) => {
                    if (e.target.value === "custom") {
                      setShowCustomEmail(true);
                      setCustomEmail("");
                    } else {
                      setEmailSuffix(e.target.value);
                    }
                  }}
                  disabled={isLoading}
                >
                  <option value="@ntnu.no">@ntnu.no</option>
                  <option value="custom">Annet</option>
                </select>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="din@epost.no"
                  className="border-2 border-tpBlue/50 focus:border-tpBlue focus:ring-2 focus:ring-tpBlue/20"
                  required
                  disabled={isLoading}
                  value={customEmail}
                  onChange={(e) => setCustomEmail(e.target.value)}
                />
                <button
                  type="button"
                  className="text-sm text-tpBlue underline hover:text-tpPink text-left"
                  onClick={() => {
                    setShowCustomEmail(false);
                    setEmailSuffix("ntnu.no");
                  }}
                >
                  Gå tilbake til NTNU-epost
                </button>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Passord</Label>
            <Input id="password" name="password" type="password" placeholder="Passord" className="border-2 border-tpBlue/50 focus:border-tpBlue focus:ring-2 focus:ring-tpBlue/20" required disabled={isLoading} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="year">Årstrinn</Label>
            <Select name="year" required disabled={isLoading}>
              <SelectTrigger className="border-2 border-tpBlue/50 focus:border-tpBlue focus:ring-2 focus:ring-tpBlue/20">
                <SelectValue placeholder="Velg årstrinn" />
              </SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4, 5].map((year) => (
                  <SelectItem key={year} value={year.toString()}>
                    {year}. år
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="programId">Studieprogram</Label>
            <Select
              name="programId"
              required
              onValueChange={(value) => setSelectedProgram(Number.parseInt(value))}
              disabled={isLoading}
            >
              <SelectTrigger className="border-2 border-tpBlue/50 focus:border-tpBlue focus:ring-2 focus:ring-tpBlue/20">
                <SelectValue placeholder="Velg studieprogram" />
              </SelectTrigger>
              <SelectContent>
                {programsLoading ? (
                  <SelectItem value="loading" disabled>
                    Laster studieprogrammer...
                  </SelectItem>
                ) : (
                  studyPrograms?.map((program) => (
                    <SelectItem key={program.id} value={program.id.toString()}>
                      {program.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          {hasSpecializations && (
            <div className="space-y-2">
              <Label htmlFor="specializationId">Spesialisering</Label>
              <Select
                name="specializationId"
                onValueChange={(value) => setSelectedSpecialization(Number.parseInt(value))}
                disabled={isLoading}
              >
                <SelectTrigger className="border-2 border-tpBlue/50 focus:border-tpBlue focus:ring-2 focus:ring-tpBlue/20">
                  <SelectValue placeholder="Velg spesialisering (valgfritt)" />
                </SelectTrigger>
                <SelectContent>
                  {specializationsLoading ? (
                    <SelectItem value="loading" disabled>
                      Laster spesialiseringer...
                    </SelectItem>
                  ) : (
                    specializations?.map((spec) => (
                      <SelectItem key={spec.id} value={spec.id.toString()}>
                        {spec.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          )}

          <Button type="submit" className="w-full bg-tpBlue hover:bg-tpBlue/90 text-white" disabled={isLoading}>
            {isLoading ? (
              <>
                <ReloadIcon className="mr-2 h-4 w-4 animate-spin" />
                Registrerer...
              </>
            ) : (
              "Registrer deg"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
