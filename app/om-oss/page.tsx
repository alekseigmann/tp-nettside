import { trpc } from "@/server/api/trpc/server";
import { createClient } from "@/utils/supabase/server";
import { HeroSection } from "@/components/about-us/HeroSection";
import { CoreValuesSection } from "@/components/about-us/CoreValuesSection";
import { OrganizationSection } from "@/components/about-us/OrganizationSection";
import { InfoAccordion } from "@/components/about-us/InfoAccordion";
import { TeamSection } from "@/components/about-us/TeamSection";
import { JoinUsSection } from "@/components/about-us/JoinUsSection";

export default async function OmOss() {
  // Fetch students using tRPC
  const students = await trpc.students.getAll();

  // Fetch companies for stats
  const companies = await trpc.companies.getAll();

  // Get storage URL for subgroup images
  const supabase = await createClient();
  const { data: url } = await supabase.storage
    .from("images")
    .getPublicUrl("subgroup");

  if (!students) {
    return (
      <div className="container mx-auto py-10 mt-20">
        <div className="flex items-center justify-center h-[50vh]">
          <p className="text-muted-foreground">Kunne ikke laste studentdata</p>
        </div>
      </div>
    );
  }

  // Map students to the format expected by the component
  const mappedStudents = students.map((student) => ({
    id: student.id,
    name: `${student.firstname || ""} ${student.surname || ""}`.trim(),
    position: "Student", // Default position, adjust as needed
    created_at: student.created_at || new Date().toISOString(),
    phone: null,
    picture_url: null,
    tp_mail: student.email || null,
  }));

  // Calculate stats for the hero section
  const stats = {
    memberCount: students.length,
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
