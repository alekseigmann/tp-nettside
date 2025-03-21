"use client";

import { Button } from "./ui/button";
import Link from "next/link";
import { signOutAction } from "@/app/actions";
import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { UserIcon, HomeIcon, LogOutIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type UserMenuProps = {
  user: {
    id: string;
    email?: string;
    user_metadata?: {
      first_name?: string;
      last_name?: string;
      profile_image_url?: string;
    };
    profile_image_url?: string;
  } | null;
  student?: {
    id: string;
    profile_image_url?: string | null;
    firstname?: string | null;
    surname?: string | null;
    email?: string | null;
  } | null;
};

export default function UserMenu({ user, student }: UserMenuProps) {
  const router = useRouter();

  const handleNavigation = (url: string) => {
    router.push(url);
  };

  // Get initials for avatar fallback
  const getInitials = () => {
    if (user?.user_metadata?.first_name) {
      return user.user_metadata.first_name.charAt(0).toUpperCase();
    }
    if (student?.firstname) {
      return student.firstname.charAt(0).toUpperCase();
    }
    return user?.email?.charAt(0).toUpperCase() || "U";
  };

  // Get user display name
  const getDisplayName = () => {
    const name =
      user?.user_metadata?.first_name ||
      student?.firstname ||
      user?.email?.split("@")[0] ||
      student?.email?.split("@")[0] ||
      "bruker";
    // Capitalize the first letter
    return name.charAt(0).toUpperCase() + name.slice(1);
  };

  // Get profile image URL
  const getProfileImageUrl = () => {
    // Try different possible locations for the profile image URL
    return (
      // Check in student object first (from database)
      student?.profile_image_url ||
      // Check in user metadata (from auth)
      user?.user_metadata?.profile_image_url ||
      // Check if it's directly on the user object
      user?.profile_image_url ||
      // Default fallback
      "/icons/user_icon.png"
    );
  };

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Link href={"/sign-in"}>
          <Button
            variant="outline"
            className="bg-tpBlue text-white border-white hover:bg-white hover:text-tpBlue h-9 px-3 md:h-10 md:px-4"
          >
            <UserIcon className="h-4 w-4 mr-2" />
            Logg inn
          </Button>
        </Link>
        <div className="hidden md:block border-r border-white/20 h-6"></div>
        <Link href={"/sign-up"}>
          <Button className="hidden md:flex bg-white text-tpBlue hover:bg-white/90 font-medium h-9 px-3 md:h-10 md:px-4">
            Bli medlem
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="relative h-10 w-10 rounded-full overflow-hidden ring-offset-background transition-all hover:ring-2 hover:ring-tpPink hover:ring-offset-2"
        >
          <Avatar className="h-9 w-9 border-2 border-transparent transition-all">
            <AvatarImage
              src={getProfileImageUrl()}
              alt={user.email || "User"}
            />
            <AvatarFallback className="bg-gradient-to-br from-tpPink to-tpBlue text-white font-semibold">
              {getInitials()}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-60 p-2 mt-1 overflow-hidden"
        align="end"
        sideOffset={8}
      >
        <div className="flex flex-col pb-2">
          <div className="flex items-center gap-3 p-2 mb-1">
            <Avatar className="h-11 w-11 border-2 border-tpPink">
              <AvatarImage
                src={getProfileImageUrl()}
                alt={user.email || "User"}
              />
              <AvatarFallback className="bg-gradient-to-br from-tpPink to-tpBlue text-white font-semibold">
                {getInitials()}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <p className="font-medium">Hei {getDisplayName()}!</p>
              {user?.email && (
                <p className="text-xs text-muted-foreground truncate max-w-[180px]">
                  {user.email}
                </p>
              )}
            </div>
          </div>
        </div>

        <DropdownMenuSeparator />

        <div className="p-1">
          <DropdownMenuItem
            onClick={() => handleNavigation("/min-side")}
            className="flex items-center gap-2 py-2.5 px-2 cursor-pointer rounded-md hover:bg-accent transition-colors"
          >
            <HomeIcon className="h-4 w-4 text-tpBlue" />
            <span>Min side</span>
          </DropdownMenuItem>
        </div>

        <DropdownMenuSeparator />

        <div className="p-1">
          <DropdownMenuItem asChild>
            <form action={signOutAction} className="w-full">
              <button
                className="w-full text-start cursor-pointer flex items-center gap-2 py-2.5 px-2 rounded-md hover:bg-accent transition-colors group"
                type="submit"
              >
                <LogOutIcon className="h-4 w-4 text-red-500" />
                <span className="text-red-500">Logg ut</span>
              </button>
            </form>
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
