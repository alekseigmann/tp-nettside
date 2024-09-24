'use client'

import { Student } from "@/app/global";
import Link from "next/link";
import { useEffect } from "react";

type navbarprops = {
    student: Student
}

const Navbar = ({student}: navbarprops) => {
    // const { user, setUser, isCreatingUser }
    const currentstudent = student

    return (
        <nav className='flex items-center bg-tpBlue h-24 sticky top-0'>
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
            <div className='flex items-center justify-center w-1/5 text-sm text-white'>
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
            </div>
        </nav>
    )
}

export default Navbar;