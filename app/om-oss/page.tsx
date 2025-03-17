import { trpc } from "@/server/api/trpc/server";
import { createClient } from "@/utils/supabase/server";
import { HeroSection } from "@/components/about-us/HeroSection";
import { CoreValuesSection } from "@/components/about-us/CoreValuesSection";
import { OrganizationSection } from "@/components/about-us/OrganizationSection";
import { InfoAccordion } from "@/components/about-us/InfoAccordion";
import { TeamSection } from "@/components/about-us/TeamSection";
import { JoinUsSection } from "@/components/about-us/JoinUsSection";

export default async function OmOss() {
  // Fetch admin students using tRPC
  const adminStudents = await trpc.students.getAdminStudents();

  // Fetch companies for stats
  const companies = await trpc.companies.getAll();

  // Get storage URL for subgroup images
  const supabase = await createClient();
  const { data: url } = await supabase.storage
    .from("images")
    .getPublicUrl("subgroup");

  if (!adminStudents) {
    return (
      <div className="container mx-auto py-10 mt-20">
        <div className="flex items-center justify-center h-[50vh]">
          <p className="text-muted-foreground">Kunne ikke laste studentdata</p>
        </div>
      </div>
    );
  }

  // Map admin students to the format expected by the component
  const mappedStudents = adminStudents.map((student) => {
    // Use the internal_role from the student data, or default to "Admin"
    const position = student.internal_role || "Admin";

    return {
      id: student.id,
      name: `${student.firstname || ""} ${student.surname || ""}`.trim(),
      position: position, // Use the internal role
      created_at: student.created_at || new Date().toISOString(),
      phone: null,
      picture_url: student.profile_image_url || null,
      tp_mail: student.email || null,
    };
  });

  // Calculate stats for the hero section
  const stats = {
    memberCount: adminStudents.length,
    partnerCount: companies?.length || 0,
    yearEstablished: 2010, // Hardcoded for now, could be stored in a config or database
  };

  return (
    <div className="bg-background">
      <AboutUsPage
        members={mappedStudents}
        imageUrl={url.publicUrl}
        stats={stats}
      />
    </div>
  );
}

function AboutUsPage({
  members,
  imageUrl,
  stats,
}: {
  members: any[];
  imageUrl: string;
  stats: {
    memberCount: number;
    partnerCount: number;
    yearEstablished: number;
  };
}) {
  return (
    <>
      <HeroSection imageUrl={imageUrl} stats={stats} />
      <CoreValuesSection />
      <OrganizationSection />
      <InfoAccordion />
      <TeamSection members={members} />
      <JoinUsSection />
    </>
  );
}
