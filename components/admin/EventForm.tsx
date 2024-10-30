import React, { useState } from 'react';

interface EventFormProps {
  onSubmit: (eventData: any) => void;
  companies: string[];
  handleCompanySearch: (searchTerm: string) => void;
  filteredCompanies: string[];
  setDropdownVisible: (visible: boolean) => void;
  setCompany: (company: string) => void;
  loading: boolean;
  error: string;
  success: string;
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
  success
}) => {
  const [company, setCompanyInput] = useState('');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [place, setPlace] = useState('');
  const [restaurant, setRestaurant] = useState('');
  const [places, setPlaces] = useState(0);
  const [responsible, setResponsible] = useState('');
  const [description, setDescription] = useState('');
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);

  const handleCompanyClick = (company: string) => {
    setCompany(company); // Set selected company
    setCompanyInput(company); // Update input field with selected company
    setIsDropdownVisible(false); // Hide dropdown after selection
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const eventData = {
      company,
      title,
      date,
      place,
      restaurant,
      places,
      responsible,
      description,
    };
    onSubmit(eventData); // Pass the form data back to the parent
  };

  return (
    <form className="bg-white shadow-md rounded px-8 pt-6 pb-8 mb-4" onSubmit={handleSubmit}>
      <div className="mb-4 relative">
        <label className="block text-gray-700 text-sm font-bold mb-2">Bedrift</label>
        <input
          type="text"
          value={company}
          onChange={(e) => {
            setCompanyInput(e.target.value);
            handleCompanySearch(e.target.value); // Search companies
          }}
          onFocus={() => setIsDropdownVisible(true)}
          required
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          placeholder="Søk etter bedrift"
        />
        {isDropdownVisible && filteredCompanies.length > 0 && (
          <ul className="bg-white border border-gray-300 mt-1 max-h-40 rounded-md shadow-lg overflow-y-auto absolute z-10 w-full">
            {filteredCompanies.map((comp, index) => (
              <li
                key={index}
                onClick={() => handleCompanyClick(comp)} // Select company on click
                className="px-4 py-2 cursor-pointer hover:bg-gray-200"
              >
                {comp}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-bold mb-2">Tittel</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          placeholder="Skriv inn tittel på arrangement"
        />
      </div>

      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-bold mb-2">Dato</label>
        <input
          type="datetime-local"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
        />
      </div>

      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-bold mb-2">Sted</label>
        <input
          type="text"
          value={place}
          onChange={(e) => setPlace(e.target.value)}
          required
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          placeholder="Sted"
        />
      </div>

      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-bold mb-2">Spisested</label>
        <input
          type="text"
          value={restaurant}
          onChange={(e) => setRestaurant(e.target.value)}
          required
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          placeholder="Restaurant"
        />
      </div>

      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-bold mb-2">Antall plasser</label>
        <input
          type="number"
          value={places}
          onChange={(e) => setPlaces(parseInt(e.target.value, 10))}
          required
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          placeholder="0"
        />
      </div>

      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-bold mb-2">Ansvarlig</label>
        <input
          type="text"
          value={responsible}
          onChange={(e) => setResponsible(e.target.value)}
          required
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
          placeholder="Navn på arrangement ansvarlig"
        />
      </div>

      <div className="mb-4">
        <label className="block text-gray-700 text-sm font-bold mb-2">Beskrivelse</label>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
        />
      </div>

      <div className="flex items-center justify-between">
        <button
          type="submit"
          disabled={loading}
          className={`bg-red-500 hover:bg-red-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:shadow-outline ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {loading ? 'Oppretter...' : 'Opprett'}
        </button>
      </div>
      {error && <p className="text-red-500 text-xs mt-4">{error}</p>}
      {success && <p className="text-green-500 text-xs mt-4">{success}</p>}
    </form>
  );
};

export default EventForm;
