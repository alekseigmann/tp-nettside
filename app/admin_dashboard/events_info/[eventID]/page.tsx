"use client";

import Attendees from "@/app/components/admin/Attendees";
import Billinfo from "@/app/components/admin/Billinfo";
import EventForm from "@/app/components/forms/EventForm";
import { Button } from "@/app/components/ui/button";
import { createClient } from "@/utils/supabase/client";
import Link from "next/link";
import { useParams } from "next/navigation";
import router from "next/router";
import type React from "react";
import { useEffect, useState } from "react";

const supabase = createClient();

const EventInfo: React.FC = () => {
  const { eventID } = useParams();
  const [eventData, setEventData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [attendees, setAttendees] = useState<any[]>([]);
  const [error, setError] = useState("");
  const deleteEvent = async (
    eventId: string,
    setError: (msg: string) => void,
  ): Promise<boolean> => {
    if (!eventId) {
      setError("No event ID provided for deletion.");
      return false;
    }

    try {
      const { error } = await supabase
        .from("events")
        .delete()
        .eq("id", eventId);

      if (error) {
        setError(error.message);
        return false;
      }

      return true;
    } catch (err) {
      setError("Unexpected error occurred.");
      return false;
    }
  };

  useEffect(() => {
    const fetchEventData = async () => {
      setLoading(true);
      const { data } = await supabase
        .from("events")
        .select("*")
        .eq("id", eventID)
        .single();
      setLoading(false);
      setEventData(data);
      const { data: attendeesData } = await supabase
        .from("attendees")
        .select("*")
        .eq("event_id", eventID);
      setAttendees(attendeesData || []);

      setLoading(false);
    };

    fetchEventData();
  }, [eventID]);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <h1 className="text-3xl font-bold my-8">
        {eventData?.title || "Event Info"}
      </h1>
      <div className="flex flex-row w-full">
        <div className="flex flex-col w-1/2">
          <div className="flex flex-row items-center w-2/3 ">
            <Button className="mx-6 w-1/4 rounded-full bg-tpBlue text-white px-4 py-2 hover:bg-tpPink">
              <Link href={`/admin_dashboard/editevent/${eventID}`}>
                Endre arrangement
              </Link>
            </Button>
            <Button
              onClick={async () => {
                if (
                  confirm("Trykk 'ok' for å bekrefte sletting av arrangement.")
                ) {
                  const isDeleted = await deleteEvent(
                    eventID.toString(),
                    setError,
                  );
                  if (isDeleted) {
                    console.log("Event deleted successfully.");
                    router.back();
                  } else {
                    console.error("Failed to delete the event.");
                  }
                }
              }}
              className=" w-1/4 rounded-full bg-tpBlue text-white px-4 py-2 hover:bg-tpPink"
            >
              Slett arrangement
            </Button>
          </div>
          <EventForm
            initialEventData={eventData}
            readOnly
            companies={[]}
            handleCompanySearch={(searchTerm: string): void => {
              throw new Error("Function not implemented.");
            }}
            filteredCompanies={[]}
            setDropdownVisible={(visible: boolean): void => {
              throw new Error("Function not implemented.");
            }}
            setCompany={(company: string): void => {
              throw new Error("Function not implemented.");
            }}
            loading={false}
            error={""}
            success={""}
          />
        </div>
        <div className="w-1/2 m-8">
          <Attendees attendees={attendees} />
          <Billinfo />
        </div>
      </div>
    </div>
  );
};

export default EventInfo;
