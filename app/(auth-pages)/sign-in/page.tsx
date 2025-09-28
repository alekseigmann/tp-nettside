"use client";

import { signInAction } from "@/app/actions";
import { FormMessage } from "@/components/ui/form-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { Label } from "@/components/ui/label";
import Image from "next/image";
import { useState, useEffect } from "react";
import { ReloadIcon } from "@radix-ui/react-icons";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

export default function SignIn() {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [showSuggestion, setShowSuggestion] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const successParam = searchParams.get("success");

  useEffect(() => {
    if (errorParam) {
      toast.error(errorParam);
      router.replace("/sign-in");
      setIsLoading(false);
    }
    if (successParam) {
      toast.success(successParam);
      router.replace("/sign-in");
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

    await signInAction(formData);
  };

  return (
    <div className="bg-tpBg p-6">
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
        <h1 className="text-2xl font-bold text-center text-tpBlue">Logg inn</h1>
        <p className="text-center text-muted-foreground">
          Har du ikke en konto?{" "}
          <Link
            className="text-tpBlue font-medium underline hover:text-tpPink"
            href="/sign-up"
          >
            Registrer deg
          </Link>
        </p>
      </div>
      <div>
        <form className="flex flex-col space-y-4" onSubmit={handleSubmit}>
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
                  setEmail(email + "@stud.ntnu.no");
                  setShowSuggestion(false);
                }}
              >
                {email}@ntnu.no
              </div>
            )}
          </div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label htmlFor="password">Passord</Label>
              <Link
                className="text-xs text-tpBlue underline hover:text-tpPink"
                href="/forgot-password"
              >
                Glemt passord?
              </Link>
            </div>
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
          <Button
            type="submit"
            className="w-full bg-tpBlue hover:bg-tpBlue/90 text-white"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <ReloadIcon className="mr-2 h-4 w-4 animate-spin" />
                Logger inn...
              </>
            ) : (
              "Logg inn"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
