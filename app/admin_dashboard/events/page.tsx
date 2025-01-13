"use client"; 

import React, { useEffect, useState } from 'react';
import Link from "next/link";
import { createClient } from '@/utils/supabase/client'; 

const supabase = createClient();

type Event = {
    id: string;  // Add the ID type here
    company: string;
    date: string;
    place: string;
    restaurant: string;
    responsible: string;
    posted: boolean;
};

function formatEventDate(dateString: string | number | Date) {
    const date = new Date(dateString);
  
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hour = String(date.getHours()).padStart(2, '0');
    const minute = String(date.getMinutes()).padStart(2, '0');
  
    return `${day}.${month}.${year}, ${hour}:${minute}`;
  }

export default function Arrangementer() {
    const [events, setEvents] = useState<Event[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch data from Supabase
        const fetchEvents = async () => {
            const { data, error } = await supabase
                .from('events')  // Ensure 'events' is the correct table name
                .select('*');  // Adjust columns to match table

            if (error) {
                console.error('Error fetching data:', error);  // Log any errors
            } else {
                console.log('Fetched data:', data);  // Log the fetched data for debugging
                setEvents(data || []);  // Set the events state if data is fetched
            }
            setLoading(false);
        };

        fetchEvents();
    }, []);

    if (loading) {
        return <p>Loading...</p>;
    }

    if (events.length === 0) {
        return <p>INGEN ARRANGEMENTER UTE</p>;
    }

    console.log('Rendering events:', events);  // Log the events that will be rendered

    return (
        <div className="flex flex-col items-center m-8 min-h-screen">
            <div className="w-full flex justify-center mb-8">
                <button className="rounded-full bg-tpPink text-white px-6 py-3 hover:bg-red-500">
                    <Link href="/admin_dashboard/newevent">Opprett arrangement</Link>
                </button>
            </div>

            <div className="w-full flex flex-col space-y-6">
                {events.map((event) => (
                    <div
                        key={event.id}
                        className="flex justify-between items-center p-6 bg-white rounded-xl shadow-lg border border-gray-200">
                        <div className="font-bold text-2xl flex-shrink-0 w-1/4">
                            {event.company} 
                        </div>

                        <div className="text-left w-2/4">
                        <p className="font-bold text-lg">
                            Dato: {formatEventDate(event.date)}
                        </p>
                            <p className="text-md">Ansvarlig: {event.responsible}</p>
                        </div>

                        <div className="flex-shrink-0">
                            <button className="mr-3 rounded-full bg-green-600 text-white px-4 py-2 hover:bg-green-700"> 
                                <Link href={`/admin_dashboard/events_info/${event.id}`}> Informasjon </Link>
                                </button>
                            <button className="rounded-full bg-tpPink text-white px-4 py-2 hover:bg-red-500">
                                <Link href={`/admin_dashboard/editevent/${event.id}`}>Endre arrangement</Link>
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

