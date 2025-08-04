"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { useState } from "react";
import { trpc } from "@/server/api/trpc/client";

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter } from "next/navigation";
import { EventRegistration } from "@/components/EventRegistration";
import { Turtle } from "lucide-react";
import { getUserData} from "@/utils/auth-helpers";
import { poolsRouter } from "@/server/api/routes/pools";


// const chartData = [
//   {
//     linjeforening: "Emil",
//     attendees: 10,
//     registered: 11,
//     yearsRegistered: [4, 5, 3, 4, 5, 0],
//   },
//   {
//     linjeforening: "Marin",
//     attendees: 5,
//     registered: 11,
//     yearsRegistered: [6, 2, 3, 4, 5, 1],
//   },
//   {
//     linjeforening: "Bygg",
//     attendees: 3,
//     registered: 5,
//     yearsRegistered: [6, 2, 3, 7, 5, 0],
//   },
//   {
//     linjeforening: "Berg",
//     attendees: 4,
//     registered: 5,
//     yearsRegistered: [6, 2, 3, 4, 5, 3],
//   },
//   {
//     linjeforening: "Maskin",
//     attendees: 5,
//     registered: 6,
//     yearsRegistered: [5, 2, 3, 4, 1, 6],
//   },
//   {
//     linjeforening: "Data",
//     attendees: 4,
//     registered: 6,
//     yearsRegistered: [2, 2, 3, 4, 5, 2],
//   },
//   {
//     linjeforening: "Elkraft",
//     attendees: 4,
//     registered: 7,
//     yearsRegistered: [4, 2, 3, 4, 4, 6],
//   },
//   {
//     linjeforening: "Kjemi",
//     attendees: 7,
//     registered: 7,
//     yearsRegistered: [4, 2, 3, 4, 5, 0],
//   },
//   {
//     linjeforening: "Matte",
//     attendees: 4,
//     registered: 8,
//     yearsRegistered: [4, 2, 3, 4, 5, 0],
//   },
//   {
//     linjeforening: "Fysikk",
//     attendees: 4,
//     registered: 6,
//     yearsRegistered: [2, 2, 3, 4, 5, 0],
//   },
//   {
//     linjeforening: "Bio",
//     attendees: 4,
//     registered: 4,
//     yearsRegistered: [4, 2, 2, 4, 5, 0],
//   },
// ];
// Attendees and registered should be a sum of the arrays yearsregistered and yearsattendees, however the setup now is only for testing purposes.
const chartConfig = {
  attendees: {
    label: "Oppmøte",
    color: "#0f2535",
  },
  registered: {
    label: "Påmeldte",
    color: "#eb675d",
  },
  yearsRegistered: {
    label: "Årstrinn",
    color: "#0f2535",
  },
} satisfies ChartConfig;

// const summedAttendees = chartData.reduce(
//   (sum, item) => sum + item.attendees,
//   0
// );

// const summedYears = chartData[0].yearsRegistered.map((_, index) => ({
//   year: `${index + 1}. klasse`,
//   value: chartData.reduce((sum, item) => sum + item.yearsRegistered[index], 0),
// }));

// const expandedSummedYears = chartData.flatMap((item) =>
//   item.yearsRegistered.map((value, index) => ({
//     linjeforening: item.linjeforening,
//     year: `${index + 1}. klasse`,
//     value: value,
//   }))
// );

export default function EventStatistics({
  params,
}: {
  params: { id: string };
}) {
  const router = useRouter();
  const eventId = params.id;
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const eventIdNumber = parseInt(eventId, 10);

  //Check if user us admin

  
  const { data: isAdmin, isLoading: isAdminLoading } =
    trpc.admin.isAdmin.useQuery();

  // Get pools for this event
  const { data: pools, isLoading: loadingPools } =
    trpc.pools.getByEvent.useQuery(eventIdNumber, {
      refetchOnMount: true,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      staleTime: 0,
    });

    
  // Get registrations for this event
  const { data: registrations, isLoading: loadingRegistrations } =
    trpc.registrations.getByEvent.useQuery(eventIdNumber, {
      refetchOnMount: true,
      refetchOnWindowFocus: true,
      staleTime: 0,
      refetchOnReconnect: true,
    });

  const [selectedLinjeforening, setSelectedLinjeforening] = useState("all");

  // const filteredData =
  //   selectedLinjeforening === "all"
  //     ? summedYears
  //     : expandedSummedYears.filter(
  //         (item) => item.linjeforening == selectedLinjeforening
  //       );

  const summedPools =
    pools?.reduce((sum, pool) => sum + (pool.capacity || 0), 0) || 0;

  const summedWaitinglist =
    registrations?.filter((r) => r.status === "waitlist").length || 0;

  const summedRegistered =
    registrations?.filter((r) => r.status === "registered").length || 0;

  return (
    <div className="flex flex-col items-center justify-center  p-10 w-full h-full ">
      <h1 className="text-4xl font-bold items-left w-3/4 text-tpText">
        Statistikk
      </h1>

      <div>
        <EventRegistration eventId={eventIdNumber} />
      </div>

      <div className="flex flex-col items-left p-10 justify-center md:w-full w-3/4 h-full">
        <h1 className="text-xl md:font-semi font-bold text-tpText mb-4">
          Antall oppmøte og påmeldte
        </h1>
        <div className="flex flex-row items-left space-x-20 w-full">
          <div>
            <span className="text-[100px] text-tpBlue text-primary ">
              {summedPools}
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

          {/* <div>
            <span className="text-[100px] text-tpBlue text-primary ">
              {summedAttendees}
            </span>
            <h1 className="text-xl">Møtt opp</h1>
          </div> */}
        </div>
      </div>

      {/* Number of attendies from each year and from each study direction */}
      {/* <div className="flex flex-col items-center p-10 justify-center w-3/4 h-full">
        <h1 className="text-xl font-bold w-full items-left text-tpText mb-4">
          Antall påmeldte og plasser for hver linjeforening
        </h1>

        <div className="flex flex-col p-10 items-left w-full">
          <Select onValueChange={(value) => setSelectedLinjeforening(value)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Velg linjeforening" />
            </SelectTrigger>
            <SelectContent position="popper">
              <SelectItem value="all">Alle</SelectItem>
              {chartData.map((item) => (
                <SelectItem key={item.linjeforening} value={item.linjeforening}>
                  {item.linjeforening}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
          <BarChart accessibilityLayer data={filteredData}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="year"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
            />
            <YAxis tickLine={false} tickMargin={10} axisLine={false} />
            <Bar
              dataKey="value"
              fill="var(--color-yearsRegistered)"
              radius={4}
            />
          </BarChart>
        </ChartContainer>
      </div> */}

      {/* <div className="flex flex-col items-center p-10 justify-center w-3/4 h-full">
        <h1 className="text-xl font-bold items-left w-full text-tpText mb-4">
          Oppmøte fra hver linjeforening
        </h1>
        <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
          <BarChart accessibilityLayer data={chartData}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="linjeforening"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
            />
            <YAxis tickLine={false} tickMargin={10} axisLine={false} />

            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            <Bar dataKey="attendees" fill="var(--color-attendees)" radius={4} />
            <Bar
              dataKey="registered"
              fill="var(--color-registered)"
              radius={4}
            />
          </BarChart>
        </ChartContainer>
      </div> */}
    </div>
  );
}
