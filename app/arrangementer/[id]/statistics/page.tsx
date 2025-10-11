

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { trpc } from "@/server/api/trpc/server";
import { getUserData } from "@/utils/auth-helpers";



import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";




const chartConfig = {
  registered: {
    label: "Registered",
    color: "#0f2535",
  },
  present: {
    label: "Present",
    color: "#eb675d",
  },
} satisfies ChartConfig;



export default async function EventStatistics({
  params,
}: {
  params: { id: string };
}) {
  
  const eventId = params.id;
  

  //Check if user us admin

  // const { data: isAdmin, isLoading: isAdminLoading } =
  //   trpc.admin.isAdmin.useQuery();

  const {isAdmin, user} = await getUserData();

  
  try {
    const event = await trpc.events.getOne((eventId));

    if (!event) {
      return (
        <div>
          finner ingen arrangement
        </div>
      );
    }
    
    const capacity = event.total_capacity;
    const { pools } = event;

    const registrationCount =  await trpc.registrations.getRegistrationCountByEvent(Number(eventId))
      : 0;






  // Summer per linjeforening
    
      
        


    return (
      <div className="flex flex-col items-center justify-center  p-10 w-full h-full ">
        <h1 className="text-4xl font-bold items-left w-3/4 text-tpText">
          Statistikk
        </h1>

        <div className="flex flex-col items-left p-10 justify-center md:w-full w-3/4 h-full">
          <h1 className="text-xl md:font-semi font-bold text-tpText mb-4">
            Antall oppmøte og påmeldte
          </h1>
          <div className="flex flex-row items-left space-x-20 w-full">
            <div>
              <span className="text-[100px] text-tpBlue text-primary ">
                {capacity}
              </span>
              <h1 className="text-xl">Plasser</h1>
            </div>

            <div>
              <span className="text-[100px] text-tpBlue text-tpText ">
                {summedRegistered}
              </span>
              <h1 className="text-xl">Påmeldte</h1>
            </div>

            <div>
              <span className="text-[100px] text-tpBlue text-primary ">
                {summedWaitinglist}
              </span>
              <h1 className="text-xl">Venteliste</h1>
            </div>

            <div>
              <span className="text-[100px] text-tpBlue text-primary ">
                {summedAttendees}
              </span>
              <h1 className="text-xl">Møtt opp</h1>
            </div>
          </div>
        </div>

        <ChartContainer config={chartConfig} className="h-[400px] w-full">
          <BarChart data={linjeForeningData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar dataKey="registered" fill={chartConfig.registered.color} />
            <Bar dataKey="present" fill={chartConfig.present.color} />
          </BarChart>
        </ChartContainer>
      </div>
    );
  } catch (error) {
    console.error("Error rendering eventpage", error);
    return (
      <div> Noe gikk galt</div>
    );
  }

}
