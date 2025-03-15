import { Footer } from "@/components/Footer";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import Companycard from "../../components/user/fp-company-card";
import Adcard from "../../components/ui/job-ad-card";
import NewCompanycard from "../../components/ui/new-company-card";
import { cookies } from "next/headers";
import Link from "next/link";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Jobadcard from "../../components/user/jobadcard";
import Companies from "../admin_dashboard/companies/page";
import StudentCreationHandler from "@/components/StudentCreationHandler";
import EmailConfirmationToast from "@/components/EmailConfirmationToast";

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

  // Continue with fetching public data regardless of authentication
  const { data: jobads, error: jobaderror } = await supabase
    .from("JobListing")
    .select("*");

  if (jobaderror) {
    return jobaderror;
  }

  const companyIds = jobads.map((jobad) => jobad.company);

  const { data: company, error: companyerror } = await supabase
    .from("Company")
    .select("*")
    .in("org_number", companyIds);

  if (companyerror) {
    return companyerror;
  }

  const { data: event, error: eventerror } = await supabase
    .from("Event")
    .select("*");

  if (eventerror) {
    return eventerror;
  }

  const eventIds = event.map((event) => event.company);

  return (
    <>
      {/* Add StudentCreationHandler for authenticated users */}
      {isAuthenticated && <StudentCreationHandler />}

      {/* Show toast notification if email was just confirmed */}
      {isNewlyConfirmed && <EmailConfirmationToast />}

      {/* TEKNOLOGIPORTEN */}
      <div className="flex flex-col h-screen ">
        <div className="flex flex-col h-1/6 w-screen px-10 ">
          <div className="flex flex-row justify-left h-3/5 ">
            <img
              src="../logo/tp_helmork.png"
              alt="TP logo"
              className="w-96 object-contain"
            />
          </div>
          <div className="flex flex-row justify-left h-2/5 font-bold lg:text-2xl md:text-xl text-tpBlue">
            NTNUs største multidisiplinære bedriftskontakt
          </div>
        </div>

        <div className="flex flex-row h-5/6 p-10 py-10">
          <div
            className="flex flex-col w-3/5 bg-red-200 rounded-3xl mx-10 "
            style={{
              backgroundImage: `url('/pagecontent/forsidebilde_hvit.jpg')`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
            }}
          ></div>

          <div className="flex flex-col w-2/5 justify-content gap-y-10 ">
            <div
              className="flex flex-row h-1/2 bg-blue-100  rounded-3xl"
              style={{
                backgroundImage: `url('/logo/Akerdagen.JPG')`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
              }}
            ></div>

            <div
              className="flex flex-col h-1/2  bg-red-200  rounded-3xl"
              style={{
                backgroundImage: `url('/logo/Kakestand.JPG')`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
              }}
            ></div>
          </div>
        </div>
      </div>

      {/* Karusell */}
      <div
        className="flex flex-col h-screen w-screen bg-cover bg-center"
        style={{ backgroundImage: `url('/pagecontent/forsidebilde_hvit.jpg')` }}
      >
        <div className="flex flex-col h-1/6 my-10 justify-center items-center ">
          <h1 className="text-black font-extrabold text-4xl">
            Kommende arrangementer
          </h1>
        </div>

        <div className="flex flex-col h-4/6 m-10 p-5 ">
          <Carousel className="w-full ">
            <CarouselContent className="w-full flex flex-row gap-0">
              <CarouselItem className="flex flex-row lg:basis-1/3 md:basis-1/2 items-center justify-center">
                <NewCompanycard
                  company={"DNV"}
                  dateDay={"Mandag"}
                  date={10112024}
                  time={1730}
                  place={"S7"}
                  food={"Fire fine"}
                ></NewCompanycard>
              </CarouselItem>
              <CarouselItem className="flex lg:basis-1/3 md:basis-1/2 items-center justify-center">
                <NewCompanycard
                  company={"DNV"}
                  dateDay={"Tirsdag"}
                  date={200122025}
                  time={1730}
                  place={"R1"}
                  food={"Graffi"}
                ></NewCompanycard>
              </CarouselItem>
              <CarouselItem className="flex flex-row lg:basis-1/3 md:basis-1/2 items-center justify-center">
                <NewCompanycard
                  company={"DNV"}
                  dateDay={"Onsdag"}
                  date={20012025}
                  time={1730}
                  place={"R1"}
                  food={"Graffi"}
                ></NewCompanycard>
              </CarouselItem>
              <CarouselItem className="flex flex-row lg:basis-1/3 md:basis-1/2 items-center justify-center">
                <NewCompanycard
                  company={"DNV"}
                  dateDay={"Torsdag"}
                  date={20012025}
                  time={1730}
                  place={"R1"}
                  food={"Graffi"}
                ></NewCompanycard>
              </CarouselItem>
            </CarouselContent>
            <CarouselPrevious />
            <CarouselNext />
          </Carousel>
        </div>
      </div>

      {/* Stillingsannonser og reklame for bedrifter */}

      <div className="flex flex-row h-screen w-screen">
        <div className="flex flex-col w-1/2  justify-center pl-20 pr-10 py-10 bg-gray-100">
          <div className="flex flex-col h-full bg-white justify-between pt-10 rounded-l-3xl shadow ">
            <div className="flex flex-row w-full mx-10 justify-left items-center">
              <h1 className="text-black font-extrabold text-4xl">
                Stillingsannonser
              </h1>
            </div>

            <div className="flex flex-col h-full pt-15 space-y-5  py-5 px-10 pb-10 ">
              <Adcard
                company={"DNV"}
                deadline={11112024}
                title={"Internship Summer 2025"}
              ></Adcard>
              <Adcard
                company={"DNV"}
                deadline={11112024}
                title={"CEO"}
              ></Adcard>
              <Adcard
                company={"DNV"}
                deadline={11112024}
                title={"CEO"}
              ></Adcard>
            </div>
          </div>
        </div>

        <div className="flex flex-col w-1/2 bg-gray-100 py-10 pl-10 pr-20">
          <div className="flex flex-col h-full justify-top rounded-r-3xl shadow bg-white">
            <div className="flex flex-col w-full h-1/6">
              <h1 className="text-black font-extrabold text-2xl mt-10 m-7">
                Ukens Bedrift
              </h1>
            </div>

            <div className="flex flex-col h-1/6 px-10">
              <Companycard
                company="Equinor"
                dateDay="Uke 15"
                date={22.05}
              ></Companycard>
            </div>

            <div className="flex flex-col h-1/3">
              <div className="flex flex-col h-1/5 font-extrabold text-2xl ml-7">
                Våre sammarbeidspartnere
              </div>

              <div className="flex flex-col h-4/5 px-10">
                <div className="flex flex-row h-1/2 justify-between items-center">
                  <Link
                    href="https://www.dnv.no/"
                    className="flex flex-col w-1/3 h-full items-center justify-center"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="../logoerKA/dnv_trans.png"
                      alt="DNV Logo"
                      className="w-72 object-contain"
                    />
                  </Link>

                  <Link
                    href="https://www.aboveit.no/"
                    className="flex flex-col w-1/3 h-full items-center justify-center"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="../logoerKA/aboveit_black.png"
                      alt="aboveit Logo"
                      className="h-auto object-contain "
                    />
                  </Link>

                  <Link
                    href="https://www.ey.com/no_no"
                    className="flex flex-col w-1/3 h-full items-center justify-center"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="../logoerKA/EY_logo_2.png"
                      alt="EY Logo"
                      className="w-20 object-scale-down "
                    />
                  </Link>
                </div>

                <div className="flex flex-row h-1/2 justify-between items-center">
                  <Link
                    href="https://www.banenor.no/"
                    className="flex flex-col w-1/3 h-full items-center justify-center"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="../logoerKA/BaneNOR_logo_cropped.png"
                      alt="BaneNOR Logo"
                      className="w-72 object-contain"
                    />
                  </Link>

                  <Link
                    href="https://t1energy.com/"
                    className="flex flex-col w-1/3 h-full items-center justify-center"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="../logoerKA/freyr_logo.png"
                      alt="Freyr Logo"
                      className="h-auto object-contain "
                    />
                  </Link>

                  <Link
                    href="https://www.equinor.com/no"
                    className="flex flex-col w-1/3 h-full items-center justify-center"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <img
                      src="../logoerKA/equinor_logo.png"
                      alt="Equinor Logo"
                      className="object-contain "
                    />
                  </Link>
                </div>
              </div>
            </div>

            <div className="flex flex-col h-1/3">
              <div className="flex flex-col h-1/4 font-extrabold text-2xl mx-7">
                Kontakt oss
              </div>

              <div className="flex flex-row h-3/4 items-center justify-center">
                <div className="flex flex-col w-1/2 justify-center items-center">
                  Student
                </div>

                <div className="flex flex-col w-1/2 justify-center items-center">
                  Bedrift
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
