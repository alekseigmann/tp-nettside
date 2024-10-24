'use client'

import { SupportCases } from "@/app/global";
import { createClient } from "@/utils/supabase/client";
import { useEffect, useState } from "react";
import SupportTable from "../../../components/admin/SupportTable";

export default function Support() {
      const supabase = createClient()

      const [cases, setCases] = useState<SupportCases[]>([])

      useEffect(() => {
            (async () => {
                  try {
                        const { data, error } = await supabase
                              .from('support_cases')
                              .select('*')
                        
                        if (error) throw error; // Throw error to be caught in catch block

                        if (data) {
                              const sortedData = data.sort((a, b) => {
                                    if (a.status !== b.status) { // Sort by status
                                          return a.status ? 1 : -1
                                    }

                                    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime(); //Sort by created_at
                              })
                              setCases(sortedData)
                        }
                  } catch (error) {
                        console.error('Error fetching support cases:', error)
                  }
            })();
      }, []);

      return (
            <div className="min-h-screen p-4">
                  <h1 className="flex flex-row w-full items-center justify-center text-3xl font-semi m-10">
                        Supportsaker
                  </h1>
                  <SupportTable cases={cases} />
            </div>
      )
}