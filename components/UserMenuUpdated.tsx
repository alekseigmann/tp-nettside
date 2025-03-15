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

type UserMenuProps = {
  user: {
    id: string;
    email?: string;
    user_metadata?: {
      first_name?: string;
      last_name?: string;
    };
  } | null;
};

export default function UserMenuUpdated({ user }: UserMenuProps) {
  const router = useRouter();

  const handleNavigation = (url: string) => {
    router.push(url);
  };

  // Get initials for avatar fallback
  const getInitials = () => {
    if (user?.user_metadata?.first_name) {
      return user.user_metadata.first_name.charAt(0).toUpperCase();
    }
    return user?.email?.charAt(0).toUpperCase() || "U";
  };

  if (!user) {
    return (
      <Link href={"/sign-in"}>
        <Button variant="ghost" className="text-white hover:bg-tpBlue/80">
          Logg inn
        </Button>
      </Link>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
          <Avatar>
            <AvatarImage
              src="/icons/user_icon.png"
              alt={user.email || "User"}
            />
            <AvatarFallback className="bg-tpPink text-white">
              {getInitials()}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="end">
        <DropdownMenuLabel>
          Hei{" "}
          {user.user_metadata?.first_name ||
            user.email?.split("@")[0] ||
            "bruker"}
          !
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => handleNavigation("/dashboard")}>
          Dashbord
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleNavigation("/profile")}>
          Endre profil
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleNavigation("/")}>
          Brukerinformasjon
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleNavigation("/admin_dashboard")}>
          Admin
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <form action={signOutAction}>
            <button
              className="w-full text-start cursor-pointer text-red-500"
              type="submit"
            >
              Logg ut
            </button>
          </form>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
