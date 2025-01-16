"use client"; 

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation'; // Import Next.js router for navigation
import { createClient } from '@/utils/supabase/client'; 

const supabase = createClient();

type Event = {
    id: string; 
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
    const router = useRouter(); // Initialize Next.js router

    useEffect(() => {
        // Fetch data from Supabase
        const fetchEvents = async () => {
            const { data, error } = await supabase
                .from('events')
                .select('*');

            if (error) {
                console.error('Error fetching data:', error);
            } else {
                console.log('Fetched data:', data);
                setEvents(data || []);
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

    console.log('Rendering events:', events);

    return (
        <div className="flex flex-col items-center m-8 min-h-screen">
            <div className="w-full flex justify-center mb-8">
                <button className="rounded-full bg-tpPink text-white px-6 py-3 hover:bg-red-500">
                    <a href="/admin_dashboard/newevent">Opprett arrangement</a>
                </button>
            </div>

            <div className="w-2/3 flex flex-col ">
                {events.map((event) => (
                    <div
                        key={event.id}
                        className="flex justify-between items-center p-6 bg-white rounded-xl shadow-lg border border-gray-200 cursor-pointer hover:bg-gray-100 hover:shadow-md transition-all duration-200"
                        onClick={() => router.push(`/admin_dashboard/events_info/${event.id}`)} // Navigate on click
                        title="Klikk for mer informasjon" // Tooltip on hover
                    >
                        <div className="font-bold text-2xl flex-shrink-0 w-1/4">
                            {event.company}
                        </div>

                        <div className="text-left w-2/4">
                            <p className="font-bold text-lg">Dato: </p>
                            <p> {formatEventDate(event.date)}</p>
                        </div>
                        <div className="text-left w-2/4">
                            <p className="font-bold text-lg">Ansvarlig: </p>
                                <p>{event.responsible}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
