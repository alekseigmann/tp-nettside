export const dynamic = "force-dynamic";
import { ProfileEditor } from "@/components/profile/ProfileEditor";
import { UserPenalties } from "@/components/profile/UserPenalties";
import { HydrateClient } from "@/server/api/trpc/server";
import { createClient } from "@/utils/supabase/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Min Side | Teknologiporten",
  description: "Din personlige side hos Teknologiporten",
};

export default async function MinSide() {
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

  // If student record doesn't exist, redirect to home
  if (studentError || !student) {
    console.error("Student record not found:", studentError?.message);
    redirect("/");
  }

  // Fetch user penalties
  const { data: penalties, error: penaltiesError } = await supabase
    .from("Penalty")
    .select(
      `
      *,
      Event:source_event (
        id,
        title,
        start_time
      )
    `
    )
    .eq("user", data.user.id)
    .order("source_event", { ascending: false });

  if (penaltiesError) {
    console.error("Error fetching penalties:", penaltiesError.message);
  }

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">
          Velkommen, {student.firstname}!
        </h1>
        <p className="text-xl text-muted-foreground mb-4">
          Administrer din profil og se dine prikker
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Profile Section */}
        <div>
          <h2 className="text-2xl font-semibold mb-6">Din Profilinformasjon</h2>
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <HydrateClient>
              <ProfileEditor
                initialData={{
                  userId: student.id,
                  firstname: student.firstname || "",
                  surname: student.surname || "",
                  email: student.email || "",
                  year: student.year || 1,
                  profilePictureUrl: student.profile_image_url || "",
                }}
              />
            </HydrateClient>
          </div>
        </div>

        {/* Penalties Section */}
        <div>
          <h2 className="text-2xl font-semibold mb-6">Dine Prikker</h2>
          <HydrateClient>
            <UserPenalties penalties={penalties || []} />
          </HydrateClient>
        </div>
      </div>
    </div>
  );
}
