"use client"

//To see page, go to /admin/stats

// This page is not placed right now, but it will be used to get statistics over the attendees of each event, and which study program they are in. It will be linked på "se statitikk" from attendees page from /components/admin/Attendees.tsx

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";

const chartData = [
  { linjeforening: "Emil", attendees: 10, registered: 11, years: [1, 2, 3, 4, 5, 6] },
  { linjeforening: "Marin", attendees: 5, registered: 11, years: [1, 2, 3, 4, 5, 6] },
  { linjeforening: "Bygg", attendees: 3, registered: 5, years: [1, 2, 3, 4, 5, 6] },
  { linjeforening: "Berg", attendees: 4, registered: 5, years: [1, 2, 3, 4, 5, 6] },
  { linjeforening: "Maskin", attendees: 5, registered: 6, years: [1, 2, 3, 4, 5, 6] },
  { linjeforening: "Data", attendees: 4, registered: 6, years: [1, 2, 3, 4, 5, 6] },
  { linjeforening: "Elkraft", attendees: 4, registered: 7, years: [1, 2, 3, 4, 5, 6] },
  { linjeforening: "Kjemi", attendees: 7, registered: 7, years: [1, 2, 3, 4, 5, 6] },
  { linjeforening: "Matte", attendees: 4, registered: 8, years: [1, 2, 3, 4, 5, 6] },
  { linjeforening: "Fysikk", attendees: 4, registered: 6, years: [1, 2, 3, 4, 5, 6] },
  { linjeforening: "Bio", attendees: 4, registered: 4, years: [1, 2, 3, 4, 5, 6] },
];

const chartConfig = {
  attendees: {
    label: "Oppmøte",
    color: "#0f2535",

  },
  registered: {
    label: "Påmeldte",
    color: "#eb675d",
  },
  years: {
    label: "Årstrinn",
    color: "#0f2535",
  },
} satisfies ChartConfig;
 

const summedYears = chartData[0].years.map((_, index)=> chartData.reduce((sum, item)=> sum + item.years[index],0));




export default async function Stats() {

  return (
    <div className="flex flex-col items-center justify-center p-10 w-full h-full">
      <h1 className="text-4xl font-bold items-left w-full text-tpText">
        Statistikk
      </h1>

      <div className="flex flex-col items-center p-10 justify-center w-3/4 h-full">
        <h1 className="text-xl font-bold text-tpText mb-4">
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
            <Bar 
                dataKey="attendees" 
                fill="var(--color-attendees)" 
                radius={4} 
                />
            <Bar
              dataKey="registered"
              fill="var(--color-registered)"
              radius={4}
            />
          </BarChart>
        </ChartContainer>
      </div>

      <div className="flex flex-col items-center p-10 justify-center w-3/4 h-full">
        <h1 className="text-xl font-bold text-tpText mb-4">
            Antall påmeldte fra hvert klassestrinn
        </h1>
        
        <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
            <BarChart accessibilityLayer data={chartData}>
            <Bar dataKey="years" fill="var(--color-years)" radius={4} />
            

            
            </BarChart>
        </ChartContainer>

      </div>
    </div>
  );
}
