"use client";

import { signInAction } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import Link from "next/link";
import Image from "next/image";
import { ReloadIcon } from "@radix-ui/react-icons";
import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

export default function SignIn() {
  const [isLoading, setIsLoading] = useState(false);
  const [emailPrefix, setEmailPrefix] = useState("");
  const [selectedSuffix, setSelectedSuffix] = useState("@ntnu.no");
  const [customDomain, setCustomDomain] = useState(false);
  const [customSuffix, setCustomSuffix] = useState("");

  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const successParam = searchParams.get("success");

  const suffixOptions = ["@ntnu.no"];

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

    const fullEmail = `${emailPrefix}${
      customDomain ? `@${customSuffix}` : selectedSuffix
    }`;

    const formData = new FormData(event.currentTarget);
    formData.set("email", fullEmail);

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
      <form className="flex flex-col space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <Label htmlFor="email">E-post</Label>
          <div className="flex items-stretch w-full max-w-md rounded-md overflow-hidden border border-tpBlue/50 focus-within:ring-2 focus-within:ring-tpBlue/20">
            <Input
              id="emailPrefix"
              type="text"
              placeholder="brukernavn"
              value={emailPrefix}
              onChange={(e) => setEmailPrefix(e.target.value)}
              className="rounded-none border-0 border-r border-tpBlue/30 focus-visible:ring-0"
              disabled={isLoading}
              required
            />
            {customDomain ? (
              <Input
                type="text"
                placeholder="dittdomene.no"
                value={customSuffix}
                onChange={(e) => setCustomSuffix(e.target.value)}
                className="rounded-none border-0 focus-visible:ring-0"
                disabled={isLoading}
                required
              />
            ) : (
              <Select
                value={selectedSuffix}
                onValueChange={(value) => {
                  if (value === "custom") {
                    setCustomDomain(true);
                    setCustomSuffix("");
                  } else {
                    setSelectedSuffix(value);
                  }
                }}
                disabled={isLoading}
              >
                <SelectTrigger className="rounded-none bg-white border-0 w-[9rem] pl-2 pr-4 text-sm text-left focus:ring-0 focus:ring-offset-0">
                  <SelectValue placeholder="@ntnu.no" />
                </SelectTrigger>
                <SelectContent>
                  {suffixOptions.map((suffix) => (
                    <SelectItem key={suffix} value={suffix}>
                      {suffix}
                    </SelectItem>
                  ))}
                  <SelectItem value="custom">Annet…</SelectItem>
                </SelectContent>
              </Select>
            )}
          </div>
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
  );
}
