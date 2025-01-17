'use client'

import { Student } from "@/app/global";
import Link from "next/link";
import { useEffect } from "react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu"
import Login from "./login";
import MenuIcon from '@mui/icons-material/Menu';
  


type navbarprops = {
    student: Student
}

const Navbar = ({student}: navbarprops) => {
    const currentstudent = student ? student : null;
    const role = student ? student.role : "";

    const handleNavigation = (url: string) => {
        window.location.href = url;
      };

    const isadmin = (role: string) => {
        if(role == "board" || role == "admin") {
            return true
        }
        return false
    };

    return (
        <nav className='flex items-center bg-tpBlue h-24 sticky top-0 text-white z-[999]'>
            <div className='flex items-center justify-center w-1/5'>
                <Link href={"/"}><img className='h-16' src="/logo/teknologiporten.png"/></Link>
            </div>
            <div className='hidden lg:flex items-center justify-center w-3/5'>
                <ul className='flex flex-row space-x-20 font-semibold text-sm text-white'>
                    <li className='group relative'>
                        <Link href={"/arrangementer"}>
                            Arrangementer
                        </Link>
                        <span className='block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-tpPink'></span>
                    </li>
                    <li className='group relative'>
                        <Link href={"/jobads"}>
                            Stillingsannonser
                        </Link>
                        <span className='block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-tpPink'></span>
                    </li>
                    <li className='group relative'>
                        <Link href={"/"}>
                            Kalender
                        </Link>
                        <span className='block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-tpPink'></span>
                    </li>
                    <li className='group relative'>
                        <Link href={"/"}>
                            Om oss
                        </Link>
                        <span className='block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-tpPink'></span>
                    </li>
                </ul>
            </div>
            
            <div className="flex flex-row w-full items-center justify-end mr-8 lg:hidden">
                <DropdownMenu>
                    <DropdownMenuTrigger>
                        <MenuIcon fontSize="large" className="text-white"/>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className=" bg-tpBlue z-1 px-4 text-white lg:hidden">
                        <Link href={"/arrangementer"}>
                            <DropdownMenuItem>Arrangementer</DropdownMenuItem>
                        </Link>
                        <Link href={"/stillingsannonser"}>
                            <DropdownMenuItem>Stillingsannonser</DropdownMenuItem>
                        </Link>
                        <Link href={"/"}>
                            <DropdownMenuItem>Kalender</DropdownMenuItem>
                        </Link>
                        <Link href={"/"}>
                            <DropdownMenuItem>Om oss</DropdownMenuItem>
                        </Link>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <div className="flex flex-row items-center justify-center w-1/5 mr-8">
                {student && (
                    <DropdownMenu>
                        <DropdownMenuTrigger>
                            <p className="hidden lg:block 2xl:block ">Hei {currentstudent.name}!</p>
                            <img className="lg:hidden" src="/icons/user_icon.png"/>
                        
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="z-[1000]">
                        <DropdownMenuItem onClick={() => handleNavigation('/')}>Endre profil</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleNavigation('/')}>Brukerinformasjon</DropdownMenuItem>
                        {isadmin(role) && (
                            <DropdownMenuItem onClick={() => handleNavigation('/admin_dashboard')}>Admin</DropdownMenuItem>
                        )}
                        <form action="/auth/signout" method="post">
                            <DropdownMenuItem>
                                <button className="button block w-full h-full text-start" type="submit">
                                            Logg ut
                                </button>
                            </DropdownMenuItem>
                        </form>
                        
                    </DropdownMenuContent>
                </DropdownMenu>
                )}

                {!student && (
                    <Link href={"/login"}>Logg inn</Link>
                )}
            </div>
                
        </nav>
    )
}

export default Navbar;