import { resetPasswordAction } from "@/app/actions";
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

export default function ResetPassword({
  searchParams,
}: {
  searchParams: { error?: string; success?: string };
}) {
  return (
    <Card className="border-2 border-tpBlue shadow-lg">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold text-center text-tpBlue">
          Tilbakestill passord
        </CardTitle>
        <CardDescription className="text-center">
          Skriv inn ditt nye passord nedenfor.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="flex flex-col space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">Nytt passord</Label>
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="Nytt passord"
              className="border-2 border-tpBlue/50 focus:border-tpBlue focus:ring-2 focus:ring-tpBlue/20"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Bekreft passord</Label>
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              placeholder="Bekreft passord"
              className="border-2 border-tpBlue/50 focus:border-tpBlue focus:ring-2 focus:ring-tpBlue/20"
              required
            />
          </div>
          <Button
            type="submit"
            className="w-full bg-tpBlue hover:bg-tpBlue/90 text-white"
            formAction={resetPasswordAction}
          >
            Tilbakestill passord
          </Button>
          <FormMessage message={searchParams} />
        </form>
      </CardContent>
    </Card>
  );
}
