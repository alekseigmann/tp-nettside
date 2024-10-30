'use client'
import React, { useState } from 'react';
import EventForm from '@/components/admin/EventForm';
import InvitedStudyFilter from '@/components/admin/invited_study_filter';

const CreateEvent: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [companies, setCompanies] = useState<string[]>([]);
  const [filteredCompanies, setFilteredCompanies] = useState<string[]>([]);

  const handleCompanySearch = (searchTerm: string) => {
    // Filter companies logic based on search term
  };

  const handleSubmit = async (eventData: any) => {
    setLoading(true);
    // Your form submission logic
    setLoading(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <h1 className="text-3xl font-bold mb-8">Opprett arrangement</h1>

      <div className="flex flex-row space-x-8 w-full">
        <div className="w-1/2">
          <EventForm
            onSubmit={handleSubmit}
            companies={companies}
            handleCompanySearch={handleCompanySearch}
            filteredCompanies={filteredCompanies}
            setDropdownVisible={() => {}}
            setCompany={() => {}}
            loading={loading}
            error={error}
            success={''}
          />
        </div>

        <div className="w-1/2">
          <InvitedStudyFilter />
        </div>
      </div>
    </div>
  );
};

export default CreateEvent;
