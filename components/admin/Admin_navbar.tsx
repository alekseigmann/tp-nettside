'use client'


import { Student } from "@/app/global"
import MenuIcon from '@mui/icons-material/Menu';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu"
import Link from "next/link"
import { useState } from "react";
  

type adminnavbarprops = {
    student: Student
}

const Admin_navbar = ({student}: adminnavbarprops) => {


    return (
        <nav className='flex flex-row z-[1000] bg-tpBlue h-24 sticky top-0 text-white'>
            <div className='flex flex-row justify-start ml-8 items-center  w-1/5 '>
                <Link href={"/"}><img className='h-16' src="/logo/teknologiporten_rod.png"/></Link>
            </div>
            <div className='hidden lg:flex items-center justify-center w-3/5'>
                <ul className='flex flex-row space-x-20 font-semibold text-sm text-white'>
                    <li className='group relative'>
                        <Link href={"/"}>
                            Kalender
                        </Link>
                        <span className='block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-tpPink'></span>
                    </li>
                    <li className='group relative'>
                        <Link href={"/admin_dashboard/events"}>
                            Arrangementer
                        </Link>
                        <span className='block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-tpPink'></span>
                    </li>
                    <li className='group relative'>
                        <Link href={"/admin_dashboard/companies"}>
                            Bedrifter
                        </Link>
                        <span className='block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-tpPink'></span>
                    </li>
                    <li className='group relative'>
                        <Link href={"/admin_dashboard/support"}>
                            Support
                        </Link>
                        <span className='block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-tpPink'></span>
                    </li>
                    <li className='group relative'>
                        <Link href={"/admin_dashboard/dots"}>
                            Prikker
                        </Link>
                        <span className='block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-tpPink'></span>
                    </li>
                    <li className='group relative'>
                        <Link href={"/admin_dashboard/tpmembers"} className='inline-block whitespace-nowrap'>
                            Tp-medlemmer
                        </Link>
                        <span className='block max-w-0 group-hover:max-w-full transition-all duration-500 h-0.5 bg-tpPink'></span>
                    </li>
                </ul>
            </div>
            <div className="flex flex-row w-full items-center justify-end mr-16 lg:hidden">
                <DropdownMenu>
                    <DropdownMenuTrigger>
                        <MenuIcon fontSize="large"/>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className=" bg-tpBlue z-[1000] px-4 text-white lg:hidden">
                        <Link href={"/admin_dashboard"}>
                            <DropdownMenuItem>Kalender</DropdownMenuItem>
                        </Link>
                        <Link href={"/admin_dashboard/events"}>
                            <DropdownMenuItem>Arrangementer</DropdownMenuItem>
                        </Link>
                        <Link href={"/admin_dashboard/companies"}>
                            <DropdownMenuItem>Bedrifter</DropdownMenuItem>
                        </Link>
                        <Link href={"/admin_dashboard/support"}>
                            <DropdownMenuItem>Support</DropdownMenuItem>
                        </Link>
                        <Link href={"/admin_dashboard/dots"}>
                            <DropdownMenuItem>Prikker</DropdownMenuItem>
                        </Link>
                        <Link href={"/admin_dashboard/tpmembers"}>
                            <DropdownMenuItem>Tp-Medlemmer</DropdownMenuItem>
                        </Link>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            

        </nav>
    )
}

export default Admin_navbar;
