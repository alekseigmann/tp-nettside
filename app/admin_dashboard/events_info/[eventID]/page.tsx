'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import EventForm from '@/components/admin/EventForm';
import ViewStatistics from '@/components/admin/ViewStatistics';
import { createClient } from '@/utils/supabase/client';
import { Button } from '@/components/ui/button';

const supabase = createClient();

const EventInfo: React.FC = () => {
  const { eventID } = useParams();
  const [eventData, setEventData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchEventData = async () => {
      setLoading(true);
      const { data } = await supabase.from('events').select('*').eq('id', eventID).single();
      setLoading(false);
      setEventData(data);
    };

    fetchEventData();
  }, [eventID]);

  if (loading) return <div>Loading...</div>;

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <h1 className="text-3xl font-bold my-8">{eventData?.title || 'Event Info'}</h1>
    <div className="flex flex-row space-x-8 w-full">
        <div className="w-1/2">
     
            <EventForm initialEventData={eventData} readOnly companies={[]} handleCompanySearch={function (searchTerm: string): void {
              throw new Error('Function not implemented.');
                } } filteredCompanies={[]} setDropdownVisible={function (visible: boolean): void {
              throw new Error('Function not implemented.');
                } } setCompany={function (company: string): void {
              throw new Error('Function not implemented.');
                } } loading={false} error={''} success={''} />
        </div>
            <Button>Ta oppmøte</Button>
            <Button>Se statistikk</Button>
            <Button>Default SPU</Button>
            <Button>Lag SPU</Button>
            <Button>Send epost til alle</Button>
        </div>
    </div>
  );
};

export default EventInfo;
