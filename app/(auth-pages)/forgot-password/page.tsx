"use client";

import { forgotPasswordAction } from "@/app/actions";
import { FormMessage } from "@/components/ui/form-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { ReloadIcon } from "@radix-ui/react-icons";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

export default function ForgotPassword() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const successParam = searchParams.get("success");

  // Show toast notifications if there are error or success messages in URL params
  useEffect(() => {
    if (errorParam) {
      toast.error(errorParam);
      router.replace("/forgot-password"); // Remove the query params
      setIsLoading(false); // Reset loading state if there was an error
    }
    if (successParam) {
      toast.success(successParam);
      router.replace("/forgot-password"); // Remove the query params
      setIsLoading(false); // Reset loading state on success
    }
  }, [errorParam, successParam, router]);

  // Custom form submission handler
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true); // Set loading state when form is submitted
    const formData = new FormData(event.currentTarget);
    await forgotPasswordAction(formData);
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
        <h1 className="text-2xl font-bold text-center text-tpBlue">
          Glemt passord
        </h1>
        <p className="text-center text-muted-foreground">
          Skriv inn din e-post, så sender vi deg en lenke for å tilbakestille
          passordet ditt.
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
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="border-2 border-tpBlue hover:bg-tpBlue/10"
              asChild
              disabled={isLoading}
            >
              <Link href="/sign-in">Tilbake til innlogging</Link>
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-tpBlue hover:bg-tpBlue/90 text-white"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <ReloadIcon className="mr-2 h-4 w-4 animate-spin" />
                  Sender...
                </>
              ) : (
                "Send e-post"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
