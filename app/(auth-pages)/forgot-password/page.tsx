import { forgotPasswordAction } from "@/app/actions";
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
  CardFooter,
} from "@/components/ui/card";

export default function ForgotPassword({
  searchParams,
}: {
  searchParams: { error?: string; success?: string };
}) {
  return (
    <Card className="border-2 border-tpBlue shadow-lg">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold text-center text-tpBlue">
          Glemt passord
        </CardTitle>
        <CardDescription className="text-center">
          Skriv inn din e-post, så sender vi deg en lenke for å tilbakestille
          passordet ditt.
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
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="border-2 border-tpBlue hover:bg-tpBlue/10"
              asChild
            >
              <Link href="/sign-in">Tilbake til innlogging</Link>
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-tpBlue hover:bg-tpBlue/90 text-white"
              formAction={forgotPasswordAction}
            >
              Send e-post
            </Button>
          </div>
          <FormMessage message={searchParams} />
        </form>
      </CardContent>
    </Card>
  );
}
