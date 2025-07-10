"use server"
import SupportTable from "@/components/SupportTable";
import { Button } from "@/components/ui/button";
import { trpc } from "@/server/api/trpc/server";
import { isAdmin } from "@/utils/supabase/auth";
import { redirect } from "next/navigation";




export default async function SupportPage() {

      // Check if user is admin on the server
      const isUserAdmin = await isAdmin();
      if (!isUserAdmin) {
        redirect("/");
      }

    const [supportcases] = await Promise.all([
        trpc.supportcase.getAll()
    ])

    if(!supportcases || supportcases.length === 0) {
            return (
                <div className="container mx-auto py-10 px-4">
                    <div className=" flex flex-col md:flex-row justify-between items-start md:items-center mb-2 gap-4">
                        <h1 className="text-3xl font-bold">Supportsaker</h1>
                    </div>

                    <div className="mb-8 mt-14">
                        <p className="text-xl">Ingen saker!</p>
                    </div>
                </div>
                );
    }

    return (
    <div className="container mx-auto py-10 px-4">
        <div className=" flex flex-col md:flex-row justify-between items-start md:items-center mb-2 gap-4">
            <h1 className="text-3xl font-bold">Supportsaker</h1>
        </div>

        <div className="mb-8">
            <SupportTable cases={supportcases} />
        </div>
    </div>
    );
}