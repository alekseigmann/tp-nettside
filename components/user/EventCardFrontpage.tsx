import Link from "next/link";

import { Utensils, MapPin, Calendar, Clock } from "lucide-react";

type EventCardFrontpage = {
  dateDay: string;
  date: number;
  company: string;
  time: number;
  place: string;
  food: string;
  image: string;
};

const companyLogos: Record<string, { logo: string; name: string }> = {
  "1": { logo: "/logoerKA/equinor_logo.png", name: "Equinor" },
  "2": { logo: "/logoerKA/dnv_trans.png", name: "DNV" },
  "3": { logo: "/logoerKA/EY_logo_2.png", name: "EY" },
  "4": { logo: "/logoerKA/equinor_logo.png", name: "Equinor" },
};

const Card = ({
  dateDay,
  date,
  company,
  time,
  place,
  food,
  image,
}: EventCardFrontpage) => {
  return (
    <div className="flex flex-col bg-white rounded-3xl pt-4">
      <div className="flex flex-row h-1/4 items-center justify-center bg-transparent">
        {/* Må legge til funksjon her for å hente bilde for å stemme overns med arrangement */}
        {/* <img
          src={
            companyLogos[String(index + 1)]?.logo ||
            "/logoerKA/dnv_trans.png"
          }
          alt="Company Logo"
          className="h-10 object-contain"
        /> */}
      </div>

      <div className="flex flex-row items-center h-1/5 justify-center bg-transparent font-bold text-tpBlue text-2xl">
        {dateDay}
      </div>

      <div className="flex flex-row bg-transparent h-1/5 justify-center ">
        <div className="flex flex-row bg-transparent w-1/3 p-5 justify-center">
          <div className="flex flex-row bg-transparent w-1/3 ">
            <Utensils className="h-5 w-5 text-tpBlue flex-shrink-0" />
            <span className="text-gray-700">Fire fine</span>
          </div>
        </div>

        <div className="flex flex-row bg-transparent w-1/3 p-5 jusitfy-center">
          <div className="flex flex-row bg-transparent w-1/3 ">
            <Clock className="h-5 w-5 text-tpBlue flex-shrink-0" />
            <span className="text-gray-700">21:00</span>
          </div>
        </div>

        <div className="flex flex-row justify-center bg-transparent h-1/5">
          <div className="flex flex-row bg-transparent w-1/3 p-5 justify-center">
            <div className="flex flex-row bg-transparent w-1/3 ">
              <MapPin className="h-5 w-5 text-tpBlue flex-shrink-0" />
              <span className="text-gray-700">Sentralbygget</span>
            </div>
          </div>

          <div className="flex flex-row bg-transparent w-1/3 p-5 justify-center">
            <div className="flex flex-row bg-transparent w-1/3 ">
              <Calendar className="h-5 w-5 text-tpBlue flex-shrink-0" />
              <span className="text-gray-700">24.04</span>
            </div>
          </div>
        </div>

        <div className="flex flex-row justify-center items-center bg-red-400 h-1/5 bg-transparent">
          <Link
            href={"arrangementer"}
            className="flex flex-row bg-tpBlue w-2/3 h-1/2 items-center font-bold justify-center text-white rounded-lg"
          >
            Meld deg på
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Card;
