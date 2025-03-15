import { signInAction } from "@/app/actions";
import { FormMessage } from "@/components/ui/form-message";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";

export default function SignIn({
  searchParams,
}: {
  searchParams: { error?: string; success?: string };
}) {
  return (
    <Card className="border-2 border-tpBlue shadow-lg">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold text-center text-tpBlue">
          Logg inn
        </CardTitle>
        <CardDescription className="text-center">
          Har du ikke en konto?{" "}
          <Link
            className="text-tpBlue font-medium underline hover:text-tpPink"
            href="/sign-up"
          >
            Registrer deg
          </Link>
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="flex flex-col space-y-4">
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
            />
          </div>
          <Button
            type="submit"
            className="w-full bg-tpBlue hover:bg-tpBlue/90 text-white"
            formAction={signInAction}
          >
            Logg inn
          </Button>
          <FormMessage message={searchParams} />
        </form>
      </CardContent>
    </Card>
  );
}
