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
        <nav className='flex items-center bg-tpBlue h-24 sticky top-0 text-white'>
            <div className='flex items-center justify-center w-1/5'>
                <Link href={"/"}><img className='h-16' src="/logo/teknologiporten.png"/></Link>
            </div>
            <div className='flex items-center justify-center w-3/5'>
                <ul className='flex flex-row space-x-20 font-semibold text-sm text-white'>
                    <li className='group relative'>
                        <Link href={"/arrangementer"}>
                            Arrangementer
                        </Link>
                        <span className='block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-white'></span>
                    </li>
                    <li className='group relative'>
                        <Link href={"/stillingsannonser"}>
                            Stillingsannonser
                        </Link>
                        <span className='block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-white'></span>
                    </li>
                    <li className='group relative'>
                        <Link href={"/"}>
                            Kalender
                        </Link>
                        <span className='block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-white'></span>
                    </li>
                    <li className='group relative'>
                        <Link href={"/"}>
                            Om oss
                        </Link>
                        <span className='block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-white'></span>
                    </li>
                </ul>
            </div>
            {/* <div className='flex items-center justify-center w-1/5 text-sm text-white'>
                {student.user && (
                    <div className="flex flex-col space-x-4">
                        <form action="/auth/signout" method="post">
                            <button className="button block" type="submit">
                                Sign out
                            </button>
                            <p> Hei {currentstudent.user.email}!</p>
                        </form>    
                    </div>
                )}

                {!student.user && (
                    <Link href={"/login"}>Logg inn</Link>
                )} 
            </div> */}

            
            <div className="flex flex-row items-center justify-center w-1/5">
                {student && (
                    <DropdownMenu>
                        <DropdownMenuTrigger>Hei {currentstudent.Name}!</DropdownMenuTrigger>
                        <DropdownMenuContent>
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

            {/* <Login></Login> */}
                
        </nav>
    )
}

export default Navbar;