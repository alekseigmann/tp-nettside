'use client'

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Link from "next/link"



export default function Newcompaniy() {
    return (
        <div className="flex flex-col min-h-screen items-center">
            <h1 className="text-3xl font-semi m-10">Legg til en ny bedrift</h1>

            <Input></Input>

            <Link href = {"/admin_dashboard/companies"}>
                <Button>Legg til</Button>
            </Link>
        </div>
    )
}