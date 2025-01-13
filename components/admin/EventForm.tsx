import React, { useState, useEffect } from 'react';

interface EventFormProps {
  onSubmit?: (eventData: any) => void;
  companies: string[];
  handleCompanySearch: (searchTerm: string) => void;
  filteredCompanies: string[];
  setDropdownVisible: (visible: boolean) => void;
  setCompany: (company: string) => void;
  loading: boolean;
  error: string;
  success: string;
  initialEventData?: any;  
  readOnly?: boolean;
}

const EventForm: React.FC<EventFormProps> = ({
  onSubmit,
  companies,
  handleCompanySearch,
  filteredCompanies,
  setDropdownVisible,
  setCompany,
  loading,
  error,
  success,
  initialEventData, 
  readOnly = false, // Default to false
}) => {
  const [companyInput, setCompanyInput] = useState('');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [place, setPlace] = useState('');
  const [restaurant, setRestaurant] = useState('');
  const [students, setStudents] = useState('');
  const [responsible, setResponsible] = useState('');
  const [description, setDescription] = useState('');
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);

  // If initialEventData is provided (i.e., editing), populate the form with existing values
  useEffect(() => {
    if (initialEventData) {
      setCompanyInput(initialEventData.company);
      setTitle(initialEventData.title);

      const storedDate = new Date(initialEventData.date); // Parse Supabase date
      const formattedDate = storedDate.toISOString().slice(0, 16); // Format for 'datetime-local'
      setDate(formattedDate);
      setPlace(initialEventData.place);
      setRestaurant(initialEventData.restaurant);
      setStudents(initialEventData.places);
      setResponsible(initialEventData.responsible);
      setDescription(initialEventData.description);
    }
  }, [initialEventData]);

  const handleCompanyClick = (selectedCompany: string) => {
    setCompany(selectedCompany); // calls parent function
    setCompanyInput(selectedCompany);
    setIsDropdownVisible(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSubmit && !readOnly) {
      const eventData = {
        company: companyInput,
        title,
        date,
        place,
        restaurant,
        students,
        responsible,
        description,
      };
      onSubmit(eventData);
    }
  };

  return (
    <form className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4" onSubmit={handleSubmit}>
      {/* Form Title */}
      <h2 className="text-xl font-semibold mb-6">
        {readOnly ? 'Arrangement Info' : initialEventData ? 'Edit Event' : 'Create Event'}
      </h2>

      {/* Bedrift (Company) */}
      <div className="mb-4">
        <label className="text-gray-700 text-sm font-bold mb-2">Bedrift</label>
        <input
          type="text"
          value={companyInput}
          onChange={(e) => {
            setCompanyInput(e.target.value);
            handleCompanySearch(e.target.value);
          }}
          onFocus={() => !readOnly && setIsDropdownVisible(true)}
          readOnly={readOnly}
          required={!readOnly}
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          placeholder="Søk etter bedrift"
        />
        {isDropdownVisible && filteredCompanies.length > 0 && (
          <ul className="bg-white border border-gray-300 mt-1 max-h-40 rounded-md shadow-lg overflow-y-auto absolute z-10 w-full">
            {filteredCompanies.map((comp, index) => (
              <li
                key={index}
                onClick={() => handleCompanyClick(comp)}
                className="px-4 py-2 cursor-pointer hover:bg-gray-200"
              >
                {comp}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Tittel */}
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-bold mb-2">Tittel</label>
        <input
          type="text"
          value={title}
          onChange={(e) => !readOnly && setTitle(e.target.value)}
          readOnly={readOnly}
          required={!readOnly}
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          placeholder="Skriv inn tittel på arrangement"
        />
      </div>

      {/* Dato */}
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-bold mb-2">Dato</label>
        <input
          type="datetime-local"
          value={date}
          onChange={(e) => !readOnly && setDate(e.target.value)}
          readOnly={readOnly}
          required={!readOnly}
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
        />
      </div>

      {/* Sted */}
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-bold mb-2">Sted</label>
        <input
          type="text"
          value={place}
          onChange={(e) => !readOnly && setPlace(e.target.value)}
          readOnly={readOnly}
          required={!readOnly}
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          placeholder="Sted"
        />
      </div>

      {/* Spisested */}
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-bold mb-2">Spisested</label>
        <input
          type="text"
          value={restaurant}
          onChange={(e) => !readOnly && setRestaurant(e.target.value)}
          readOnly={readOnly}
          required={!readOnly}
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          placeholder="Restaurant"
        />
      </div>

      {/* Antall plasser */}
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-bold mb-2">Antall plasser</label>
        <input
          type="number"
          value={students}
          onChange={(e) => !readOnly && setStudents(e.target.value)}
          readOnly={readOnly}
          required={!readOnly}
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          placeholder="0"
        />
      </div>

      {/* Ansvarlig */}
      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-bold mb-2">Ansvarlig</label>
        <input
          type="text"
          value={responsible}
          onChange={(e) => !readOnly && setResponsible(e.target.value)}
          readOnly={readOnly}
          required={!readOnly}
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          placeholder="Navn på arrangement ansvarlig"
        />
      </div>

      {/* Beskrivelse */}
      <div className="mb-4">
        <label className=" text-gray-700 text-sm font-bold mb-2">Beskrivelse</label>
        <textarea
          value={description}
          onChange={(e) => !readOnly && setDescription(e.target.value)}
          readOnly={readOnly}
          required={!readOnly}
          rows={8}
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
        />
      </div>

      {/* Submit button */}
      <div className="flex items-center justify-between">
      {!readOnly && (
        <button
          type="submit"
          disabled={loading}
          className={`bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded ${
            loading ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {loading ? 'Lagrer...' : initialEventData ? 'Oppdater' : 'Opprett'}
        </button>
      )}
      </div>

      {/* Error/Success messages */}
      {error && <p className="text-red-500 text-xs mt-4">{error}</p>}
      {success && <p className="text-green-500 text-xs mt-4">{success}</p>}
    </form>
  );
};

export default EventForm;
