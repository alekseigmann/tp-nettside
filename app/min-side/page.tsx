import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { Metadata } from "next";
import { HydrateClient } from "@/server/api/trpc/server";
import { ProfileEditor } from "@/components/profile/ProfileEditor";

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

  return (
    <div className="container mx-auto py-10">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">
          Velkommen, {student.firstname}!
        </h1>
        <p className="text-xl text-muted-foreground mb-8">
          Administrer din profil
        </p>
      </div>

      <div className="max-w-3xl mx-auto">
        <h2 className="text-2xl font-semibold mb-6">Din Profilinformasjon</h2>

        <div className="bg-white p-8 rounded-lg shadow-sm">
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
    </div>
  );
}
