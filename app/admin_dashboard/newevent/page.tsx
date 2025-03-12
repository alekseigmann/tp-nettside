"use client";
import EventForm from "@/app/components/forms/EventForm";
import InvitedStudyFilter from "@/app/components/admin/invited_study_filter";
import type React from "react";
import { useState } from "react";

// 1) Import and configure Supabase
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const CreateEvent: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Example list of companies
  const [companies] = useState<string[]>([]);
  const [filteredCompanies, setFilteredCompanies] = useState<string[]>([]);

  const handleCompanySearch = (searchTerm: string) => {
    if (!searchTerm) {
      setFilteredCompanies([]);
      return;
    }
    const results = companies.filter((c) =>
      c.toLowerCase().includes(searchTerm.toLowerCase()),
    );
    setFilteredCompanies(results);
  };

  const handleSubmit = async (eventData: any) => {
    try {
      setLoading(true);
      setError("");
      setSuccess("");

      // 2) Insert into your Supabase table, e.g. 'events'
      //    Make sure your table columns match the fields in eventData
      const { data, error: insertError } = await supabase
        .from("events")
        .insert([
          {
            company: eventData.company,
            title: eventData.title,
            date: eventData.date,
            place: eventData.place,
            restaurant: eventData.restaurant,
            students: eventData.students,
            responsible: eventData.responsible,
            description: eventData.description,
            datePosted: new Date().toISOString(),
            posted: true,
          },
        ])
        .select();

      if (insertError) {
        throw insertError;
      }

      console.log("Inserted data:", data);

      setSuccess("Arrangementet ble opprettet!");
    } catch (err: any) {
      console.error(err);
      setError(`Noe gikk galt ved lagring til Supabase: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSetCompany = (company: string) => {
    console.log("Chosen company in parent:", company);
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
            setCompany={handleSetCompany}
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

export default CreateEvent;
