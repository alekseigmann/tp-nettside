import { createClient } from "@/utils/supabase/server";
import StudentCreationHandler from "@/components/StudentCreationHandler";
import EmailConfirmationToast from "@/components/EmailConfirmationToast";
import { trpc } from "@/server/api/trpc/server";
import type { Event, Company, JobListing } from "@/app/global";
import { getUserData, checkEmailConfirmation } from "@/utils/auth-helpers";

// Import modular components
import { HeroSection } from "@/components/home/HeroSection";
import { EventsSection } from "@/components/home/EventsSection";
import { PartnersSection } from "@/components/home/PartnersSection";
import { JobListingsSection } from "@/components/home/JobListingsSection";
import Link from "next/link";
import { EventSection2 } from "@/components/home/EventSection2";
import { GlosSection } from "@/components/home/GlosSection";
import { StudiesSection } from "@/components/home/StudiesSection";
import HallOfFame from "@/components/HallOfFame";

export default async function Home() {
  // Get user and student data from the cached helper function
  const { user, isAuthenticated, student } = await getUserData();

  // Check if email is newly confirmed
  const isNewlyConfirmed = checkEmailConfirmation();

  // Use tRPC to fetch data
  //const jobads = (await trpc.jobs.getAll()) as JobListing[] | undefined;

  //const companyIds = jobads?.map((jobad: JobListing) => jobad.company) || [];

  // Fetch companies using tRPC
  const companies = (await trpc.companies.getAll()) as Company[] | undefined;

  // Get events using tRPC
  const events = (await trpc.events.getAll()) as Event[] | undefined;

  const eventCompanyIds = events?.map((event: Event) => event.company) || [];

  // Filter companies to match the job listings
  const filteredCompanies =
    companies?.filter((company: Company) =>
      eventCompanyIds.includes(company.id)
    ) || [];

  // Get upcoming events
  const upcomingEvents = events
    ?.filter((event) => {
      if (!event.start_time || !event.active) return false; // only active events
      const eventDate = new Date(event.start_time);
      const now = new Date();
      return eventDate > now;
    })
    .sort((a, b) => {
      if (!a.start_time || !b.start_time) return 0;
      return (
        new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
      );
    })
    .slice(0, 6);

  // Images for scattered hero
  const heroImages = [
    {
      name: "Hovedbygget",
      picture: "/pagecontent/HovedbyggR.jpg",
    },
    {
      name: "Teknologiporten",
      picture: "/logo/tp_helmork.png",
    },
  ];

  // Partner data for carousel
  const partners = [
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

  const studies = [
    {
      name: "Smørekoppen",
      logo: "../linjeforeninger/Smorekoppen.png",
      url: "https://www.xn--smrekoppen-1cb.no/",
    },
    {
      name: "H.M. Aarhønen",
      logo: "../linjeforeninger/Aarhonen.png",
      url: "https://aarhonen.no/",
    },
    {
      name: "EMIL",
      logo: "../linjeforeninger/Emil.png",
      url: "https://www.emilweb.no/",
    },
    {
      name: "Mannhullet",
      logo: "../linjeforeninger/Mannhullet.png",
      url: "https://www.mannhullet.no/",
    },
    {
      name: "Hybrida",
      logo: "../linjeforeninger/Hybrida.png",
      url: "https://hybrida.no/",
    },
    {
      name: "Leonardo",
      logo: "../linjeforeninger/Leonardo.png",
      url: "https://www.industrielldesign.no/",
    },
    {
      name: "Bergstuderendes Forening",
      logo: "../linjeforeninger/Berg.png",
      url: "https://bergstud.no/",
    },
  ];

  return (
    <div className="flex flex-col space-y-2 pb-20 bg-tpBg">
      {/*HeroSection */}
      <GlosSection heroImages={heroImages} />

      {/* Show toast for email confirmation if applicable */}
      {isNewlyConfirmed && <EmailConfirmationToast />}

      {/* Show student creation handler if needed */}
      {isAuthenticated && !student && (
        <div className="container mx-auto px-4 py-8">
          <StudentCreationHandler />
        </div>
      )}

      {/* Featured events */}

      {/* EventSection */}
      {upcomingEvents && upcomingEvents.length > 0 && (
        <EventSection2 events={upcomingEvents} companies={filteredCompanies} />
      )}

      {/* Represented studies */}
      <StudiesSection studies={studies} />

      {/* Featured partners */}
      <PartnersSection partners={partners} />

      {/* Featured job listings */}
      {/* {jobads && jobads.length > 0 && (
        <JobListingsSection
          jobads={jobads}
          filteredCompanies={filteredCompanies}
        />
      )} */}
      <HallOfFame />
    </div>
  );
}
