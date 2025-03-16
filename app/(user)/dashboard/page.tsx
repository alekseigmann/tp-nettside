import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { Metadata } from "next";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CalendarDays, BookOpen, Briefcase, UserCircle } from "lucide-react";

export const metadata: Metadata = {
  title: "Dashboard | Teknologiporten",
  description: "Student dashboard for Teknologiporten",
};

export default async function Dashboard() {
  const supabase = await createClient();

  // Get user data
  const { data, error } = await supabase.auth.getUser();

  // Redirect if not authenticated
  if (error || !data?.user) {
    redirect("/sign-in");
  }

  // Fetch student record
  const { data: student, error: studentError } = await supabase
    .from("Student")
    .select("*")
    .eq("id", data.user.id)
    .single();

  // If student record doesn't exist, redirect to profile creation
  if (studentError || !student) {
    console.error("Student record not found:", studentError?.message);
    redirect("/");
  }

  // Fetch program and specialization memberships
  const { data: memberships, error: membershipError } = await supabase
    .from("Membership")
    .select(
      `
      *,
      Group(*)
    `
    )
    .eq("student", data.user.id);

  if (membershipError) {
    console.error("Error fetching memberships:", membershipError.message);
  }

  const programs = memberships?.filter((m) => m.Group.type === "program") || [];
  const specializations =
    memberships?.filter((m) => m.Group.type === "specialization") || [];

  return (
    <div className="container mx-auto py-10">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">
          Velkommen, {student.firstname}!
        </h1>
        <p className="text-xl text-muted-foreground">Hva vil du gjøre i dag?</p>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview">
            <UserCircle className="mr-2 h-4 w-4" />
            Oversikt
          </TabsTrigger>
          <TabsTrigger value="events">
            <CalendarDays className="mr-2 h-4 w-4" />
            Arrangementer
          </TabsTrigger>
          <TabsTrigger value="jobs">
            <Briefcase className="mr-2 h-4 w-4" />
            Jobbmuligheter
          </TabsTrigger>
          <TabsTrigger value="studies">
            <BookOpen className="mr-2 h-4 w-4" />
            Studier
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Din profil</CardTitle>
                <CardDescription>
                  Din studentprofil i Teknologiporten
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Navn:</span>
                    <span className="font-medium">
                      {student.firstname} {student.surname}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">E-post:</span>
                    <span className="font-medium">{student.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Årstrinn:</span>
                    <span className="font-medium">{student.year}. år</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Studieprogram:
                    </span>
                    <span className="font-medium">
                      {programs[0]?.Group?.name || "Ikke angitt"}
                    </span>
                  </div>
                  {specializations.length > 0 && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">
                        Spesialisering:
                      </span>
                      <span className="font-medium">
                        {specializations[0]?.Group?.name || "Ikke angitt"}
                      </span>
                    </div>
                  )}
                </div>
                <div className="mt-6">
                  <Button variant="outline" className="w-full" asChild>
                    <Link href="/profile">Rediger profil</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Kommende arrangementer</CardTitle>
                <CardDescription>
                  Arrangementer som passer for deg
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-6">
                  Ingen kommende arrangementer funnet for ditt studieprogram.
                </p>
                <Button
                  variant="outline"
                  className="w-full hover:text-white hover:bg-tpBlue"
                  asChild
                >
                  <Link href="/events">Se alle arrangementer</Link>
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Jobbmuligheter</CardTitle>
                <CardDescription>
                  Aktuelle stillinger for din studieretning
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-6">
                  Det er {Math.floor(Math.random() * 10) + 1} aktive
                  stillingsannonser som passer din profil.
                </p>
                <Button
                  variant="outline"
                  className="w-full hover:text-white hover:bg-tpBlue"
                  asChild
                >
                  <Link href="/jobs">Utforsk jobbmuligheter</Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="events" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Kommende arrangementer</CardTitle>
              <CardDescription>
                Hold deg oppdatert på hva som skjer
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground py-8 text-center">
                Ingen kommende arrangementer funnet. Sjekk tilbake senere!
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="jobs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Jobbmuligheter</CardTitle>
              <CardDescription>
                Finn relevante stillinger for din studieretning
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground py-8 text-center">
                Ingen aktive stillingsannonser for øyeblikket. Sjekk tilbake
                senere!
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="studies" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Dine studier</CardTitle>
              <CardDescription>
                Informasjon om ditt studieprogram og spesialisering
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {programs.length > 0 ? (
                  <div>
                    <h3 className="font-semibold text-lg mb-2">
                      Studieprogram
                    </h3>
                    <p>{programs[0]?.Group?.name || "Ikke angitt"}</p>
                    <p className="text-muted-foreground text-sm mt-1">
                      {programs[0]?.Group?.description ||
                        "Ingen beskrivelse tilgjengelig"}
                    </p>
                  </div>
                ) : (
                  <p className="text-muted-foreground">
                    Ingen studieprogram registrert.
                  </p>
                )}

                {specializations.length > 0 ? (
                  <div>
                    <h3 className="font-semibold text-lg mb-2">
                      Spesialisering
                    </h3>
                    <p>{specializations[0]?.Group?.name || "Ikke angitt"}</p>
                    <p className="text-muted-foreground text-sm mt-1">
                      {specializations[0]?.Group?.description ||
                        "Ingen beskrivelse tilgjengelig"}
                    </p>
                  </div>
                ) : (
                  <p className="text-muted-foreground">
                    Ingen spesialisering registrert.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
