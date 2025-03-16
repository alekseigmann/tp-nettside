import { createClient } from "@/utils/supabase/server";
import { cookies } from "next/headers";
import StudentCreationHandler from "@/components/StudentCreationHandler";
import EmailConfirmationToast from "@/components/EmailConfirmationToast";
import { trpc } from "@/server/api/trpc/server";
import type { Event, Company, JobListing } from "@/app/global";

// Import modular components
import { HeroSection } from "@/components/home/HeroSection";
import { EventsSection } from "@/components/home/EventsSection";
import { PartnersSection } from "@/components/home/PartnersSection";
import { JobListingsSection } from "@/components/home/JobListingsSection";

export default async function Home() {
  const supabase = await createClient();
  const cookieStore = cookies();

  // Get user data but don't redirect if not authenticated
  const { data, error } = await supabase.auth.getUser();
  // User data will be used to personalize content if available
  const isAuthenticated = !error && data?.user;

  // Check if this is a newly confirmed email
  const isNewlyConfirmed = cookieStore.get("newly_confirmed")?.value === "true";
  if (isNewlyConfirmed) {
    // Clear the cookie
    cookies().set("newly_confirmed", "", { maxAge: 0 });
  }

  // Only fetch student data if user is authenticated
  let student = null;
  if (isAuthenticated) {
    const { data: studentData, error: studenterror } = await supabase
      .from("Student")
      .select("*")
      .eq("id", data.user.id)
      .single();

    if (!studenterror) {
      student = studentData;
    } else {
      console.error("Error fetching student data:", studenterror.message);
    }
  }

  // Use tRPC to fetch data
  const jobads = (await trpc.jobs.getAll()) as JobListing[] | undefined;
  const companyIds = jobads?.map((jobad: JobListing) => jobad.company) || [];

  // Fetch companies using tRPC
  const companies = (await trpc.companies.getAll()) as Company[] | undefined;

  // Filter companies to match the job listings
  const filteredCompanies =
    companies?.filter((company: Company) =>
      companyIds.includes(company.org_number)
    ) || [];

  // Fetch events using tRPC
  const events = (await trpc.events.getAll()) as Event[] | undefined;

  // Images for scattered hero
  const heroImages = [
    "/pagecontent/forsidebilde_hvit.jpg",
    "/logo/Akerdagen.JPG",
    "/logo/Kakestand.JPG",
    "/logoerKA/equinor_logo.png",
  ];

  // Partner data for carousel
  const partners = [
    {
      name: "DNV",
      logo: "../logoerKA/dnv_trans.png",
      url: "https://www.dnv.no/",
    },
    {
      name: "Above IT",
      logo: "../logoerKA/aboveit_black.png",
      url: "https://www.aboveit.no/",
    },
    {
      name: "EY",
      logo: "../logoerKA/EY_logo_2.png",
      url: "https://www.ey.com/no_no",
    },
    {
      name: "BaneNOR",
      logo: "../logoerKA/BaneNOR_logo_cropped.png",
      url: "https://www.banenor.no/",
    },
    {
      name: "Freyr",
      logo: "../logoerKA/freyr_logo.png",
      url: "https://t1energy.com/",
    },
    {
      name: "Equinor",
      logo: "../logoerKA/equinor_logo.png",
      url: "https://www.equinor.com/no",
    },
  ];

  return (
    <>
      {/* Add StudentCreationHandler for authenticated users */}
      {isAuthenticated && <StudentCreationHandler />}

      {/* Show toast notification if email was just confirmed */}
      {isNewlyConfirmed && <EmailConfirmationToast />}

      {/* Hero Section */}
      <HeroSection heroImages={heroImages} />

      {/* Events Section */}
      <EventsSection events={events} />

      {/* Partners Section */}
      <PartnersSection partners={partners} />

      {/* Job Listings and Weekly Featured Company Section */}
      <JobListingsSection
        jobads={jobads}
        filteredCompanies={filteredCompanies}
      />
    </>
  );
}
