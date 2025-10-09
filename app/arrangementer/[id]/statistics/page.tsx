"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { useState } from "react";
import { trpc } from "@/server/api/trpc/client";
import { useEffect} from "react";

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
import { getUserData } from "@/utils/auth-helpers";
import { poolsRouter } from "@/server/api/routes/pools";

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

type LinjeforeningData = {
  name: string;
  registered: number;
  present: number;
};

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

  const summedPools =
    pools?.reduce((sum, pool) => sum + (pool.capacity || 0), 0) || 0;

  const summedWaitinglist =
    registrations?.filter((r) => r.status === "waitlist").length || 0;

  const summedRegistered =
    registrations?.filter((r) => r.status === "registered").length || 0;

  const summedAttendees =
    registrations?.filter((r) => r.presence === "present").length || 0;

  if (loadingPools || loadingRegistrations) {
    return <div>Laster data...</div>;
  }

  if (!pools || !registrations) {
    console.warn("No pool or registrations yet", {pools, registrations})
    return <div>Ingen data tilgjengelig</div>
  }

  // Summer per linjeforening

   

  const linjeForeningData =
    pools.reduce((acc: LinjeforeningData[], pool) => {
      const poolRegistrations =
        registrations?.filter(
          (r) => r.pool?.id === pool.id && r.status === "registered"
        ) || [];

      const poolPresent = poolRegistrations.filter(
        (r) => r.presence === "present"
      ).length;

      const name = pool.name || "Ukjent";
      const existing = acc.find(
        (item: LinjeforeningData) => item.name === name
      );

      if (existing) {
        existing.registered += poolRegistrations.length;
        existing.present += poolPresent;
      } else {
        acc.push({
          name,
          registered: poolRegistrations.length,
          present: poolPresent,
        });
      }
      return acc;
    }, [] as LinjeforeningData[]) || [];

  
    
      
  // useEffect(() => {
  //   console.log("pools", pools);
  //   console.log("Registrations", registrations);
  // }, [pools, registrations]);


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
}
