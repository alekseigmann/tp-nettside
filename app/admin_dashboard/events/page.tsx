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
        return <p>INGEN ARRANGEMENT UTE</p>;
    }

    console.log('Rendering events:', events);  // Log the events that will be rendered

    return (
        <div className="flex flex-col items-center m-8 min-h-screen">
            {/* Top section with the 'Create Event' button */}
            <div className="w-full flex justify-center mb-8">
                <button className="rounded-full bg-tpPink text-white px-6 py-3 hover:bg-red-500">
                    <Link href="/newevent">Opprett arrangement</Link>
                </button>
            </div>

            {/* Event cards */}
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
                                Dato: {new Date(event.date).toLocaleString()}
                            </p>
                            <p className="text-md">Ansvarlig: {event.responsible}</p>
                        </div>

                        <div className="flex-shrink-0">
                            <button className="rounded-full bg-tpPink text-white px-4 py-2 hover:bg-red-500">
                                <Link href={`/admin_dashboard/editevent/${event.id}`}>
                                    Endre arrangement
                                </Link>
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
