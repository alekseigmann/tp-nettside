import { useState } from 'react';
import OmOss from "@/app/(user)/about_us/knapper/Om_oss/page";
import Medarbeidere from "@/app/(user)/about_us/knapper/Medarbeidere/page";
import Undergrupper from "@/app/(user)/about_us/knapper/Undergrupper/page";
import Vor_Broskyre from "./knapper/page";
import Prospective from "./knapper/Prospective/page";
import Linjeforeninger from "./knapper/Linjeforeninger/page";
import Partnere from "@/app/(user)/about_us/knapper/Partnere/page";
import Aboutusdisplay from '@/components/aboutusdisplay';
import { createClient } from '@/utils/supabase/server';

export default async function About_us() {
    const supabase = createClient();

    const {data, error} = await supabase
        .from('tp_members')
        .select("*"); 
    const {data: url} = supabase.storage.from('images').getPublicUrl("subgroup")

    if (error) {
        return error.message;
    }

    console.log(url)
    
    return (
        <div className="flex w-full min-h-screen">
            <Aboutusdisplay tpmembers={data} url={url.publicUrl} ></Aboutusdisplay>
        </div>
    );
}
