"use client";

import { signUpAction } from "@/app/actions";
import { FormMessage, type Message } from "@/components/ui/form-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import useGroups from "@/hooks/useGroups";

export default function SignUp() {
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const successParam = searchParams.get("success");

  // Create a properly typed message object
  const message: Message | undefined =
    errorParam || successParam
      ? {
          error: errorParam || undefined,
          success: successParam || undefined,
        }
      : undefined;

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

  // Update specialization options when a program is selected
  useEffect(() => {
    if (specializations && specializations.length > 0) {
      setHasSpecializations(true);
    } else {
      setHasSpecializations(false);
      setSelectedSpecialization(null);
    }
  }, [specializations]);

  return (
    <Card className="border-2 border-tpBlue shadow-lg w-full max-w-md">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold text-center text-tpBlue">
          Registrer deg
        </CardTitle>
        <CardDescription className="text-center">
          Har du allerede en konto?{" "}
          <Link
            className="text-tpBlue font-medium underline hover:text-tpPink"
            href="/sign-in"
          >
            Logg inn
          </Link>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="flex flex-col space-y-4" action={signUpAction}>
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
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">E-post</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="E-post"
              className="border-2 border-tpBlue/50 focus:border-tpBlue focus:ring-2 focus:ring-tpBlue/20"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Passord</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="Passord"
              className="border-2 border-tpBlue/50 focus:border-tpBlue focus:ring-2 focus:ring-tpBlue/20"
              required
            />
          </div>

          {/* Year Level */}
          <div className="space-y-2">
            <Label htmlFor="year">Årstrinn</Label>
            <Select name="year" required>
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
              onValueChange={(value) => setSelectedProgram(parseInt(value))}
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

          {/* Specialization - only shown if the selected program has specializations */}
          {hasSpecializations && (
            <div className="space-y-2">
              <Label htmlFor="specializationId">Spesialisering</Label>
              <Select
                name="specializationId"
                onValueChange={(value) =>
                  setSelectedSpecialization(parseInt(value))
                }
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

          {/* Error and success messages */}
          <FormMessage message={message} />

          <Button
            type="submit"
            className="w-full bg-tpBlue hover:bg-tpBlue/90 text-white"
          >
            Registrer deg
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
