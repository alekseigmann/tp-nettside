"use client";

import Link from "next/link";
import { Button } from "./ui/button";
import { Menu, MoveRight, X, Shield } from "lucide-react";
import { useState } from "react";
import type { Student } from "../app/global";
import UserMenu from "./UserMenu";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "./ui/navigation-menu";

type NavbarProps = {
  student: Student | null;
  user?: any;
  isAdmin?: boolean;
};

const Navbar = ({ student, user, isAdmin }: NavbarProps) => {
  const [isOpen, setOpen] = useState(false);
  const [selected, setSelected] = useState("");

  const navigationItems = [
    {
      title: "Arrangementer",
      href: "/arrangementer",
    },
    {
      title: "Stillingsannonser",
      href: "/jobads",
    },
    {
      title: "Bedrifter",
      href: "/bedrifter",
    },
    {
      title: "Om oss",
      href: "/om-oss",
    },
    {
      title: "Kalender",
      href: "/kalender",
    },
    {
      title: "Kontakt oss",
      href: "/contact",
    },
  ];

  // Admin navigation items
  const adminItems = [
    {
      title: "Administrer brukere",
      href: "/admin/brukere",
      description: "Administrer brukere og roller",
    },
    {
      title: "Prikkoversikt",
      href: "/admin/prikker",
      description: "Se en oversikt over registrerte prikker",
    },
    {
      title: "Support",
      href: "/admin/support",
      description: "Håndter supporthenvendelser",
    },
  ];

  // Close mobile menu when screen size changes to desktop
  const handleResize = () => {
    if (window.innerWidth >= 1024 && isOpen) {
      setOpen(false);
    }
  };

  // Add resize event listener
  if (typeof window !== "undefined") {
    window.addEventListener("resize", handleResize);
  }

  return (
    <header className="w-full z-[999] fixed top-0 left-0 bg-tpBlue text-white">
      <div className="container relative mx-auto min-h-16 md:min-h-20 flex items-center justify-between px-4 py-2 md:py-0 ">
        {/* Logo - left on mobile, center on desktop */}
        <div className="flex items-center">
          <Link href="/">
            <img
              className="h-8 md:h-10 lg:h-12 "
              src="/logo/teknologiporten.png"
              alt="Teknologiporten Logo"
            />
          </Link>
        </div>

        {/* Left side navigation - desktop */}
        <div className="hidden lg:flex lg:order-1 justify-start items-center">
          <NavigationMenu className="flex justify-start items-start">
            <NavigationMenuList className="flex justify-start gap-4 flex-row">
              {navigationItems.map((item) => (
                <NavigationMenuItem key={item.title}>
                  <Link href={item.href} legacyBehavior passHref>
                    <NavigationMenuLink className="text-white font-medium hover:text-white/80 transition-colors">
                      <Button variant="ghost" className="text-white">
                        {item.title}
                      </Button>
                    </NavigationMenuLink>
                  </Link>
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        {/* Right side with user menu and admin menu - desktop */}
        <div className="flex lg:order-3 justify-end items-center gap-3">
          {/* Admin menu */}
          {isAdmin && (
            <div className="hidden lg:block">
              <NavigationMenu>
                <NavigationMenuList>
                  <NavigationMenuItem>
                    <NavigationMenuTrigger className="font-medium text-sm text-white bg-transparent hover:bg-tpBlue/80 gap-1">
                      <Shield className="h-4 w-4" />
                      Admin
                    </NavigationMenuTrigger>
                    <NavigationMenuContent className="!w-[250px] p-3 bg-white text-black">
                      <div className="flex flex-col gap-1">
                        {adminItems.map((item) => (
                          <Link
                            href={item.href}
                            key={item.title}
                            legacyBehavior
                            passHref
                          >
                            <NavigationMenuLink className="flex flex-col hover:bg-muted py-2 px-3 rounded">
                              <span className="font-medium">{item.title}</span>
                              {item.description && (
                                <span className="text-xs text-muted-foreground mt-1">
                                  {item.description}
                                </span>
                              )}
                            </NavigationMenuLink>
                          </Link>
                        ))}
                      </div>
                    </NavigationMenuContent>
                  </NavigationMenuItem>
                </NavigationMenuList>
              </NavigationMenu>
            </div>
          )}

          {/* User menu */}
          <UserMenu user={user} student={student} />

          {/* Mobile menu toggle */}
          <Button
            variant="ghost"
            onClick={() => setOpen(!isOpen)}
            className="lg:hidden text-white p-1 h-auto"
            aria-label={isOpen ? "Lukk meny" : "Åpne meny"}
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </Button>
        </div>

        {/* Mobile menu dropdown - full screen overlay */}
        {isOpen && (
          <div className="fixed inset-0 top-16 md:top-20 bg-tpBlue z-50 overflow-y-auto pb-20">
            <div className="container mx-auto px-4 py-6 flex flex-col gap-6">
              {/* Navigation items */}
              <div className="flex flex-col gap-6">
                {navigationItems.map((item) => (
                  <div
                    key={item.title}
                    className="border-b border-white/10 pb-4"
                  >
                    <Link
                      href={item.href}
                      className="flex justify-between items-center text-white py-2"
                      onClick={() => setOpen(false)}
                    >
                      <span className="text-xl font-medium">{item.title}</span>
                      <MoveRight className="w-5 h-5 stroke-1 text-white/70" />
                    </Link>
                  </div>
                ))}

                {/* Admin menu items in mobile view */}
                {isAdmin && (
                  <div className="border-b border-white/10 pb-4">
                    <p className="text-xl font-medium text-white py-2 flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      Admin
                    </p>
                    <div className="flex flex-col gap-2 pl-4">
                      {adminItems.map((item) => (
                        <Link
                          href={item.href}
                          key={item.title}
                          className="flex justify-between items-center text-white/90 py-2"
                          onClick={() => setOpen(false)}
                        >
                          <span>{item.title}</span>
                          <MoveRight className="w-4 h-4 stroke-1 text-white/60" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;
