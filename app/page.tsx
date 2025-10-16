import { createClient } from "@/utils/supabase/server";
import StudentCreationHandler from "@/components/StudentCreationHandler";
import EmailConfirmationToast from "@/components/EmailConfirmationToast";
import { LoginInfoPopup } from "@/components/LoginInfoPopup";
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
      picture:
        "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/background/Landingssidebilder/Hovedbygget-02-cropped2.jpg",
    },
    {
      name: "Teknologiporten",
      picture:
        "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/company_logo/Tp_tekst.png",
    },
  ];

  // Partner data for carousel
  const partners = [
    {
      name: "Above IT",
      logo: "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/company_logo/aboveit.png",
      url: "https://www.aboveit.no/",
    },
    {
      name: "EY",
      logo: "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/company_logo/EY.png",
      url: "https://www.ey.com/no_no",
    },
    {
      name: "BaneNOR",
      logo: "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/company_logo/bane_nor.png",
      url: "https://www.banenor.no/",
    },
    {
      name: "Equinor",
      logo: "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/company_logo/equinor.png",
      url: "https://www.equinor.com/no",
    },
    {
      name: "Deloitte",
      logo: "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/company_logo/Deloitte.png",
      url: "https://www.equinor.com/no",
    },
  ];

  const studies = [
    {
      name: "Smørekoppen",
      logo: "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/linjeforeninger/Smorekoppen.png",
      url: "https://www.smorekoppen.no/",
    },
    {
      name: "H.M. Aarhønen",
      logo: "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/linjeforeninger/Aarhonen.png",
      url: "https://aarhonen.no/",
    },
    {
      name: "EMIL",
      logo: "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/linjeforeninger/EMIL.png",
      url: "https://www.emilweb.no/",
    },
    {
      name: "Mannhullet",
      logo: "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/linjeforeninger/Mannhullet_logo.png",
      url: "https://www.mannhullet.no/",
    },
    {
      name: "Hybrida",
      logo: "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/linjeforeninger/Hybrida.png",
      url: "https://hybrida.no/",
    },
    {
      name: "Leonardo",
      logo: "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/linjeforeninger/Leonardo.png",
      url: "https://www.industrielldesign.no/",
    },
    {
      name: "Bergstuderendes Forening",
      logo: "https://wbvqhlhkrjfsqradtgxa.supabase.co/storage/v1/object/public/images/linjeforeninger/Berg.png",
      url: "https://bergstud.no/",
    },
  ];

  const hasUpcomingEvents = Boolean(upcomingEvents && upcomingEvents.length > 0);
  const studiesOffsetClass = hasUpcomingEvents
    ? "-mt-12 sm:-mt-16 md:-mt-20 lg:-mt-24"
    : "";

  return (
    <div className="flex flex-col pb-20 bg-tpBg">
      {/*HeroSection */}
      <GlosSection heroImages={heroImages} />

      {/* Show login info popup for non-authenticated users */}
      {!isAuthenticated && <LoginInfoPopup />}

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
      {hasUpcomingEvents && (
        <EventSection2 events={upcomingEvents} companies={filteredCompanies} />
      )}

      {/* Represented studies */}
      <div className={studiesOffsetClass}>
        <StudiesSection studies={studies} />
      </div>

      {/* Featured partners */}
      <PartnersSection partners={partners} />

      {/* Featured job listings */}
      {/* {jobads && jobads.length > 0 && (
        <JobListingsSection
          jobads={jobads}
          filteredCompanies={filteredCompanies}
        />
      )} */}
    </div>
  );
}
