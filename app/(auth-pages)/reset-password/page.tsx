"use client";

import { resetPasswordAction } from "@/app/actions";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const errorParam = searchParams.get("error");
  const [isLoading, setIsLoading] = useState(false);

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    if (password !== confirmPassword) {
      setError("Passordene matcher ikke");
      setIsLoading(false);
      return;
    }

    const formData = new FormData();
    formData.append("password", password);
    formData.append("confirmPassword", confirmPassword);

    try {
      await resetPasswordAction(formData);
    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? error.message
          : "Det oppstod en feil under tilbakestilling av passord"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6")}>
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl text-tpBlue">
            Tilbakestill passord
          </CardTitle>
          <CardDescription>Skriv inn ditt nye passord nedenfor</CardDescription>
        </CardHeader>
        {errorParam && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{errorParam}</AlertDescription>
          </Alert>
        )}
        <CardContent>
          <form onSubmit={handlePasswordReset}>
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="password">Nytt passord</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  value={password}
                  className="border-2 border-tpBlue/50 focus:border-tpBlue focus:ring-2 focus:ring-tpBlue/20"
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="confirmPassword">Bekreft passord</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  required
                  value={confirmPassword}
                  className="border-2 border-tpBlue/50 focus:border-tpBlue focus:ring-2 focus:ring-tpBlue/20"
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                />
              </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
              <Button
                type="submit"
                className="w-full bg-tpBlue hover:bg-tpBlue/90 text-white"
                disabled={isLoading}
              >
                {isLoading ? "Lagrer..." : "Lagre nytt passord"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
