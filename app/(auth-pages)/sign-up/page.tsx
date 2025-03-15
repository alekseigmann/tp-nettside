import { signUpAction } from "@/app/actions";
import { FormMessage } from "@/components/ui/form-message";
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

export default function SignUp({
  searchParams,
}: {
  searchParams: { error?: string; success?: string };
}) {
  return (
    <Card className="border-2 border-tpBlue shadow-lg">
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
          <Button
            type="submit"
            className="w-full bg-tpBlue hover:bg-tpBlue/90 text-white"
            formAction={signUpAction}
          >
            Registrer deg
          </Button>
          <FormMessage message={searchParams} />
        </form>
      </CardContent>
    </Card>
  );
}
