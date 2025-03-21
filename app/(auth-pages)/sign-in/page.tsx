"use client";

import { signInAction } from "@/app/actions";
import { FormMessage } from "@/components/ui/form-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { Label } from "@/components/ui/label";
import Image from "next/image";
import { useState } from "react";
import { ReloadIcon } from "@radix-ui/react-icons";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { useEffect } from "react";

export default function SignIn() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const successParam = searchParams.get("success");

  // Show toast notifications if there are error or success messages in URL params
  useEffect(() => {
    if (errorParam) {
      toast.error(errorParam);
      router.replace("/sign-in"); // Remove the query params
      setIsLoading(false); // Reset loading state if there was an error
    }
    if (successParam) {
      toast.success(successParam);
      router.replace("/sign-in"); // Remove the query params
      setIsLoading(false); // Reset loading state on success
    }
  }, [errorParam, successParam, router]);

  // Custom form submission handler
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true); // Set loading state when form is submitted
    const formData = new FormData(event.currentTarget);
    await signInAction(formData);
  };

  return (
    <div className="bg-white p-6">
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
          <div className="space-y-2">
            <Label htmlFor="email">E-post</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="E-post"
              className="border-2 border-tpBlue/50 focus:border-tpBlue focus:ring-2 focus:ring-tpBlue/20"
              required
              disabled={isLoading}
            />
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
