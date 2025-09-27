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

  // hint state
  const [email, setEmail] = useState("");
  const [showSuggestion, setShowSuggestion] = useState(false);

  // State for the form
  const [selectedProgram, setSelectedProgram] = useState<number | null>(null);
  const [selectedSpecialization, setSelectedSpecialization] = useState<
    number | null
  >(null);
  const [hasSpecializations, setHasSpecializations] = useState(false);

  // Fetch study programs
  const { getStudyPrograms, getSpecializations } = useGroups();
  const { data: studyPrograms, isLoading: programsLoading } =
    getStudyPrograms();

  // Fetch specializations when program is selected
  const { data: specializations, isLoading: specializationsLoading } =
    getSpecializations(selectedProgram || 0);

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
        description:
          "Din konto vil bli aktivert når du bekrefter e-posten din.",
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
    const emailValue = formData.get("email") as string;

    if (
      !emailValue.endsWith("@stud.ntnu.no") &&
      !emailValue.endsWith("@ntnu.no")
    ) {
      toast.error(
        "Du må bruke en NTNU-e-post som slutter på @stud.ntnu.no eller @ntnu.no."
      );
      setIsLoading(false);
      return;
    }

    await signUpAction(formData);
  };

  return (
    <div className="bg-white p-6 w-full max-w-md">
      <div className="flex justify-center mb-6">
        <Image
          src="/logo/tp_helmork.png"
          alt="Teknologiporten"
          width={300}
          height={60}
          priority
        />
      </div>
      <div className="space-y-1 mb-6">
        <h1 className="text-2xl font-bold text-center text-tpBlue">
          Registrer deg
        </h1>
        <p className="text-center text-muted-foreground">
          Har du allerede en konto?{" "}
          <Link
            className="text-tpBlue font-medium underline hover:text-tpPink"
            href="/sign-in"
          >
            Logg inn
          </Link>
        </p>
      </div>
      <div>
        <form className="flex flex-col space-y-4" onSubmit={handleSubmit}>
          {/* Personal Information */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstname">Fornavn</Label>
              <Input
                id="firstname"
                name="firstname"
                type="text"
                placeholder="Fornavn"
                className="border-2 border-tpBlue/50 focus:border-tpBlue focus:ring-2 focus:ring-tpBlue/20"
                required
                disabled={isLoading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="surname">Etternavn</Label>
              <Input
                id="surname"
                name="surname"
                type="text"
                placeholder="Etternavn"
                className="border-2 border-tpBlue/50 focus:border-tpBlue focus:ring-2 focus:ring-tpBlue/20"
                required
                disabled={isLoading}
              />
            </div>
          </div>

          {/* Email with hint */}
          <div className="space-y-2 relative">
            <Label htmlFor="email">E-post</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="E-post"
              className="border-2 border-tpBlue/50 focus:border-tpBlue focus:ring-2 focus:ring-tpBlue/20"
              required
              disabled={isLoading}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setShowSuggestion(
                  e.target.value.length > 0 && !e.target.value.includes("@")
                );
              }}
            />
            {showSuggestion && (
              <div
                className="absolute top-full mt-1 bg-white border border-gray-300 rounded shadow p-2 text-sm cursor-pointer hover:bg-gray-100"
                onClick={() => {
                  setEmail(email + "@ntnu.no");
                  setShowSuggestion(false);
                }}
              >
                {email}@ntnu.no
              </div>
            )}
          </div>

          {/* Password */}
          <div className="space-y-2">
            <Label htmlFor="password">Passord</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="Passord"
              className="border-2 border-tpBlue/50 focus:border-tpBlue focus:ring-2 focus:ring-tpBlue/20"
              required
              disabled={isLoading}
            />
          </div>

          {/* Year Level */}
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

          {/* Study Program */}
          <div className="space-y-2">
            <Label htmlFor="programId">Studieprogram</Label>
            <Select
              name="programId"
              required
              onValueChange={(value) =>
                setSelectedProgram(Number.parseInt(value))
              }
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

          {/* Specialization */}
          {hasSpecializations && (
            <div className="space-y-2">
              <Label htmlFor="specializationId">Spesialisering</Label>
              <Select
                name="specializationId"
                onValueChange={(value) =>
                  setSelectedSpecialization(Number.parseInt(value))
                }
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

          {/* Submit */}
          <Button
            type="submit"
            className="w-full bg-tpBlue hover:bg-tpBlue/90 text-white"
            disabled={isLoading}
          >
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
