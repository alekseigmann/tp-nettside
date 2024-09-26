'use client'


import { Student } from "@/app/global"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu"
import Link from "next/link"
  

type adminnavbarprops = {
    student: Student
}

const Admin_navbar = ({student}: adminnavbarprops) => {


    return (
        <nav className='flex flex-row items-relative bg-tpBlue h-24 sticky top-0 text-white'>
            <div className='flex flex-row justify-center items-center  w-1/5 '>
                <Link href={"/"}><img className='h-16' src="/logo/teknologiporten.png"/></Link>
            </div>
            <div className='flex items-center justify-center w-3/5'>
                <ul className='flex flex-row space-x-20 font-semibold text-sm text-white'>
                    <li className='group relative'>
                        <Link href={"/"}>
                            Kalender
                        </Link>
                        <span className='block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-white'></span>
                    </li>
                    <li className='group relative'>
                        <Link href={"/admin_dashboard/events"}>
                            Arrangementer
                        </Link>
                        <span className='block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-white'></span>
                    </li>
                    <li className='group relative'>
                        <Link href={"/admin_dashboard/companies"}>
                            Bedrifter
                        </Link>
                        <span className='block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-white'></span>
                    </li>
                    <li className='group relative'>
                        <Link href={"/admin_dashboard/support"}>
                            Support
                        </Link>
                        <span className='block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-white'></span>
                    </li>
                    <li className='group relative'>
                        <Link href={"/admin_dashboard/dots"}>
                            Prikker
                        </Link>
                        <span className='block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-white'></span>
                    </li>
                    <li className='group relative'>
                        <Link href={"/admin_dashboard/tpmembers"} className='inline-block whitespace-nowrap'>
                            Tp-medlemmer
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

            {/* <DropdownMenu>
                <DropdownMenuTrigger>Hei {currentstudent.Name}!</DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => handleNavigation('/')}>Endre profil</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleNavigation('/')}>Brukerinformasjon</DropdownMenuItem>
                    {isadmin(role) && (
                        <DropdownMenuItem onClick={() => handleNavigation('/admin_dashboard')}>Admin</DropdownMenuItem>
                    )}
                    <DropdownMenuItem onClick={() => handleNavigation('/')}>Logg ut</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu> */}
        </nav>
    )
}

export default Admin_navbar;