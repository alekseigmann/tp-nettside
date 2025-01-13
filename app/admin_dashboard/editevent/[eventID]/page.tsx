'use client'

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation'; 
import EventForm from '@/components/admin/EventForm';
import InvitedStudyFilter from '@/components/admin/invited_study_filter';
import { createClient } from '@/utils/supabase/client'; 

const supabase = createClient();

const EditEvent: React.FC = () => {
  const { eventID } = useParams();  
  const [eventData, setEventData] = useState<any>(null);  
  const [loading, setLoading] = useState(false);
  const [companies, setCompanies] = useState<string[]>([]); 
  const [filteredCompanies, setFilteredCompanies] = useState<string[]>([]); 
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const deleteEvent = async (eventId: string) => {
    try {
      const { error } = await supabase
        .from('events')  // Make sure this matches your table name
        .delete()
        .eq('id', eventId);
  
      if (error) {
        console.error('Error deleting event:', error.message);
        return false;
      }
      return true;
    } catch (err) {
      console.error('Error deleting event:', err);
      return false;
    }
  };
  
  useEffect(() => {
    const fetchEventData = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('id', eventID)
        .single();
      setLoading(false);

      if (error) {
        setError('Failed to fetch event data');
        console.error(error);
      } else {
        setEventData(data);  
      }
    };

    const fetchCompanies = async () => {
      const { data, error } = await supabase
        .from('companies')
        .select('*');

      if (error) {
        console.error('Error fetching companies:', error);
      } else {
        const companyNames = data.map((company: { company_name: string }) => company.company_name);
        setCompanies(companyNames);
        setFilteredCompanies(companyNames);
      }
    };

    fetchEventData();
    fetchCompanies();
  }, [eventID]); 

  const handleSubmit = async (updatedEventData: any) => {
    setLoading(true);
    const { error } = await supabase
      .from('events')
      .update(updatedEventData)
      .eq('id', eventID);  

    setLoading(false);

    if (error) {
      setError('Kunne ikke oppdatere');
      console.error(error);
    } else {
      setSuccess('Arrangementet ble oppdatert!')
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <h1 className="text-3xl font-bold my-8">Endre arrangement </h1>
      <button
          type="submit"
          disabled={loading}
          className={`bg-red-500 hover:bg-red-700 text-white font-bold mb-6 py-2 px-4 rounded focus:outline-none focus:shadow-outline ${
            loading ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          Slett arrangement
        </button>

      <div className="flex flex-row space-x-8 w-full">
        
        <div className="w-1/2">
        
          <EventForm
            onSubmit={handleSubmit}
            initialEventData={eventData} 
            companies={companies}
            handleCompanySearch={() => {}}
            filteredCompanies={filteredCompanies}
            setDropdownVisible={() => {}}
            setCompany={() => {}}
            loading={loading}
            error={error}
            success={success} 
          />
        </div>
        
        <div className="w-1/2">
        
          <InvitedStudyFilter />
        </div>
      </div>
    </div>
  );
};

export default EditEvent;