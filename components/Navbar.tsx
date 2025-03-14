"use client";

import MenuIcon from "@mui/icons-material/Menu";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import type { Student } from "../app/global";

type navbarprops = {
  student: Student;
};

const Navbar = ({ student }: navbarprops) => {
  const currentstudent = student ? student : null;

  const handleNavigation = (url: string) => {
    window.location.href = url;
  };

  // Get initials for avatar fallback
  const getInitials = () => {
    if (currentstudent?.firstname) {
      return currentstudent.firstname.charAt(0).toUpperCase();
    }
    return "U";
  };

  return (
    <nav className="flex items-center bg-tpBlue h-24 sticky top-0 text-white z-[999] px-4 md:px-6 lg:px-8">
      <div className="flex items-center">
        <Link href={"/"} className="mr-6">
          <img
            className="h-16"
            src="/logo/teknologiporten.png"
            alt="Teknologiporten Logo"
          />
        </Link>
      </div>

      {/* Desktop navigation */}
      <div className="hidden lg:flex items-center justify-center flex-1">
        <ul className="flex flex-row space-x-20 font-semibold text-sm text-white">
          <li className="group relative">
            <Link href={"/arrangementer"}>Arrangementer</Link>
            <span className="block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-tpPink" />
          </li>
          <li className="group relative">
            <Link href={"/jobads"}>Stillingsannonser</Link>
            <span className="block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-tpPink" />
          </li>
          <li className="group relative">
            <Link href={"/"}>Kalender</Link>
            <span className="block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-tpPink" />
          </li>
          <li className="group relative">
            <Link href={"/"}>Om oss</Link>
            <span className="block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-tpPink" />
          </li>
        </ul>
      </div>

      {/* Mobile navigation */}
      <div className="flex flex-1 items-center justify-end lg:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="text-white">
              <MenuIcon fontSize="large" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="bg-tpBlue text-white">
            <nav className="flex flex-col gap-4 mt-8">
              <Link href={"/arrangementer"} className="block py-2 text-lg">
                Arrangementer
              </Link>
              <Link href={"/jobads"} className="block py-2 text-lg">
                Stillingsannonser
              </Link>
              <Link href={"/"} className="block py-2 text-lg">
                Kalender
              </Link>
              <Link href={"/"} className="block py-2 text-lg">
                Om oss
              </Link>
            </nav>
          </SheetContent>
        </Sheet>
      </div>

      <div className="ml-auto flex items-center gap-4">
        {student ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="relative h-10 w-10 rounded-full"
              >
                <Avatar>
                  <AvatarImage
                    src="/icons/user_icon.png"
                    alt={currentstudent?.firstname || "User"}
                  />
                  <AvatarFallback className="bg-tpPink text-white">
                    {getInitials()}
                  </AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end">
              <DropdownMenuLabel>
                Hei {currentstudent?.firstname || "bruker"}!
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleNavigation("/")}>
                Endre profil
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleNavigation("/")}>
                Brukerinformasjon
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleNavigation("/admin_dashboard")}
              >
                Admin
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <form action="/auth/signout" method="post">
                <DropdownMenuItem asChild>
                  <button
                    className="w-full text-start cursor-pointer text-red-500"
                    type="submit"
                  >
                    Logg ut
                  </button>
                </DropdownMenuItem>
              </form>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Link href={"/login"}>
            <Button variant="ghost" className="text-white hover:bg-tpBlue/80">
              Logg inn
            </Button>
          </Link>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
