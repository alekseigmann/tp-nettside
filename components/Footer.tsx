import {
  EnvelopeClosedIcon,
  HomeIcon,
  InstagramLogoIcon,
  LinkedInLogoIcon,
  MobileIcon,
} from "@radix-ui/react-icons";
import React from "react";
import HallOfFame from "./HallOfFame";

export const Footer = () => {
  return (
    <footer className="bg-tpBlue text-white mt-8 md:mt-12 py-8 md:py-10 border-t-4 border-white">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-10 gap-x-8">
          {/* Company Info */}
          <div className="flex flex-col items-center sm:items-start space-y-3 md:space-y-4 order-1">
            <h3 className="text-xl md:text-2xl font-bold tracking-tight">
              Teknologiporten
            </h3>
            <p className="text-gray-200 max-w-xs text-center sm:text-left text-sm md:text-base">
              NTNUs ledende bedriftskontakt for multidisiplinære selskaper.
            </p>
            <div className="flex space-x-4 pt-1 md:pt-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="hover:bg-white/10 p-2 rounded-full"
              >
                <InstagramLogoIcon className="w-5 h-5 md:w-6 md:h-6 text-gray-200 hover:text-white transform hover:scale-110 transition-all duration-300" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="hover:bg-white/10 p-2 rounded-full"
              >
                <LinkedInLogoIcon className="w-5 h-5 md:w-6 md:h-6 text-gray-200 hover:text-white transform hover:scale-110 transition-all duration-300" />
              </a>
            </div>
          </div>

          {/* Logo and Copyright */}
          <div className="flex flex-col items-center justify-center order-0 sm:order-1 md:order-2 mb-6 sm:mb-0">
            <div className="relative group">
              <img
                className="h-20 sm:h-24 md:h-28 w-auto mb-3 md:mb-4 group-hover:opacity-95 transition-opacity duration-300"
                src="/logo/teknologiporten.png"
                alt="Teknologiporten logo"
              />
              <div className="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 rounded-full transition-opacity duration-300"></div>
            </div>
            <p className="text-xs md:text-sm text-gray-200">
              &copy; {new Date().getFullYear()} Teknologiporten
            </p>
          </div>

          {/* Contact Info */}
          <div className="flex flex-col items-center sm:items-start space-y-3 md:space-y-4 order-2 sm:order-2 md:order-3">
            <h3 className="text-lg md:text-xl font-semibold mb-1 md:mb-2">
              Kontakt oss
            </h3>
            <a
              href="mailto:post@teknologiporten.no"
              className="flex items-center space-x-2 md:space-x-3 text-gray-200 hover:text-white transition-colors duration-300 text-sm md:text-base group"
            >
              <EnvelopeClosedIcon className="w-4 h-4 md:w-5 md:h-5 group-hover:text-white" />
              <span className="group-hover:underline">
                post@teknologiporten.no
              </span>
            </a>
            <a
              href="https://maps.google.com/?q=Sentralbygg+1+NTNU+Gløshaugen+7034+Trondheim"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center space-x-2 md:space-x-3 text-gray-200 hover:text-white transition-colors duration-300 text-sm md:text-base group"
            >
              <HomeIcon className="w-4 h-4 md:w-5 md:h-5 flex-shrink-0 group-hover:text-white" />
              <span className="group-hover:underline">
                Sentralbygg 1 NTNU Gløshaugen
                <br />
                7034 Trondheim
              </span>
            </a>
            <a
              href="tel:+4795729596"
              className="flex items-center space-x-2 md:space-x-3 text-gray-200 hover:text-white transition-colors duration-300 text-sm md:text-base group"
            >
              <MobileIcon className="w-4 h-4 md:w-5 md:h-5 group-hover:text-white" />
              <span className="group-hover:underline">+47 95 72 95 96</span>
            </a>
          </div>
        </div>

        <div className="mt-8 md:mt-10 pt-4 md:pt-6 border-t border-white/20 text-center text-xs md:text-sm text-gray-300">
          <p>Teknologiporten er en studentorganisasjon ved NTNU</p>
        </div>

        {/* Hall of Fame */}
        <div className="order-3 md:order-4">
          <HallOfFame />
        </div>
      </div>
    </footer>
  );
};
