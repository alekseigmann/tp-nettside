import { createClient } from "@/utils/supabase/client";
import React, { useState, useEffect } from "react";

interface StudyProgram {
  name: string;
  subprograms: string[];
}

interface InvitedStudyFilterProps {
  readOnly?: boolean; // New prop
}

const supabase = createClient();

const InvitedStudyFilter: React.FC<InvitedStudyFilterProps> = ({
  readOnly = false,
}) => {
  const [studyProgramsData, setStudyProgramsData] = useState<StudyProgram[]>(
    [],
  );
  const [selectedPrograms, setSelectedPrograms] = useState<StudyProgram[]>([]);
  const [checkedStates, setCheckedStates] = useState<{
    [key: string]: { all: boolean; [key: number]: boolean };
  }>({});
  const [numberOfStudents, setNumberOfStudents] = useState<{
    [key: string]: number;
  }>({});
  const [selectedProgramName, setSelectedProgramName] = useState<string>("");

  // Fetch study programs and subprograms from Supabase on component mount
  useEffect(() => {
    const fetchStudyPrograms = async () => {
      const { data, error } = await supabase
        .from("study") // Adjust if this table structure needs refinement
        .select("name, subprograms"); // Explicitly fetch subprograms

      if (error) {
        console.error("Error fetching study programs:", error);
      } else if (data) {
        const transformedData = data.map((study) => ({
          name: study.name,
          subprograms: study.subprograms || [], // Ensure subprograms default to an empty array
        }));
        setStudyProgramsData(transformedData);
      }
    };

    fetchStudyPrograms(); // Call the fetch function on component mount
  }, []);

  // Handle adding a study program from the dropdown
  const handleAddProgram = (program: StudyProgram) => {
    if (!selectedPrograms.some((p) => p.name === program.name)) {
      setSelectedPrograms([...selectedPrograms, program]);
    }
    setSelectedProgramName("");
  };

  const handleAllCheckboxChange = (categoryName: string, checked: boolean) => {
    setCheckedStates((prev) => {
      const updatedCheckedState = { ...prev };
      updatedCheckedState[categoryName] = {
        1: checked,
        2: checked,
        3: checked,
        4: checked,
        5: checked,
        all: checked,
      };
      return updatedCheckedState;
    });
  };

  const handleYearCheckboxChange = (
    categoryName: string,
    year: number,
    checked: boolean,
  ) => {
    setCheckedStates((prev) => ({
      ...prev,
      [categoryName]: {
        ...prev[categoryName],
        [year]: checked,
      },
    }));
  };

  const handleNumberChange = (categoryName: string, value: number) => {
    setNumberOfStudents((prev) => ({
      ...prev,
      [categoryName]: value,
    }));
  };

  return (
    <div className="invited-study-filter">
      <h2 className="text-sm font-bold mb-2">Velg studieprogram</h2>

      {/* Dropdown to add study programs */}
      {!readOnly && (
        <div className="mb-2 w-1/3">
          <select
            value={selectedProgramName}
            disabled={readOnly}
            onChange={(e) => {
              const selectedProgram = studyProgramsData.find(
                (p) => p.name === e.target.value,
              );
              if (selectedProgram) handleAddProgram(selectedProgram);
            }}
            className="border px-2 py-1 rounded text-xs w-full"
          >
            <option value="" disabled>
              Legg til studieprogram
            </option>
            {studyProgramsData.map((program, index) => (
              <option
                key={index}
                value={program.name}
                disabled={selectedPrograms.some((p) => p.name === program.name)}
              >
                {program.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <table className="min-w-full bg-white shadow-md rounded mb-2 text-xs">
        <thead>
          <tr className="bg-tpBlue text-white">
            <th className="px-2 py-1 border">Tillatte studieprogram</th>
            {[1, 2, 3, 4, 5].map((year) => (
              <th key={year} className="px-2 py-1 border">
                {year}
              </th>
            ))}
            <th className="px-2 py-1 border">Alle</th>
            <th className="px-2 py-1 border">Tillatt antall</th>
            <th className="px-2 py-1 border">Slett</th>
          </tr>
        </thead>
        <tbody>
          {selectedPrograms.map((category, index) => (
            <React.Fragment key={index}>
              {/* Main category */}
              <tr>
                <td className="px-2 py-1 font-bold border">{category.name}</td>
                {[1, 2, 3, 4, 5].map((year) => (
                  <td key={year} className="px-2 py-1 border">
                    <input
                      type="checkbox"
                      checked={checkedStates[category.name]?.[year] || false}
                      onChange={(e) =>
                        handleYearCheckboxChange(
                          category.name,
                          year,
                          e.target.checked,
                        )
                      }
                    />
                  </td>
                ))}
                <td className="px-2 py-1 border">
                  <input
                    type="checkbox"
                    checked={checkedStates[category.name]?.all || false}
                    onChange={(e) =>
                      handleAllCheckboxChange(category.name, e.target.checked)
                    }
                  />
                </td>
                <td className="px-2 py-1 border">
                  <input
                    type="number"
                    min="0"
                    value={numberOfStudents[category.name] || ""}
                    onChange={(e) =>
                      handleNumberChange(
                        category.name,
                        Number.parseInt(e.target.value),
                      )
                    }
                    className="w-full text-xs"
                  />
                </td>
                <td className="px-2 py-1 border bg-red-500 text-white">
                  <button
                    className="text-xs"
                    onClick={() =>
                      setSelectedPrograms(
                        selectedPrograms.filter(
                          (p) => p.name !== category.name,
                        ),
                      )
                    }
                  >
                    Slett
                  </button>
                </td>
              </tr>

              {/* Subprograms */}
              {category.subprograms.map((subProgram, subIndex) => (
                <tr key={subIndex}>
                  <td className="px-2 py-1 pl-4 border text-gray-700 text-xs">
                    {subProgram}
                  </td>
                  {[1, 2, 3, 4, 5].map((year) => (
                    <td key={year} className="px-2 py-1 border">
                      <input
                        type="checkbox"
                        checked={checkedStates[subProgram]?.[year] || false}
                        onChange={(e) =>
                          handleYearCheckboxChange(
                            subProgram,
                            year,
                            e.target.checked,
                          )
                        }
                      />
                    </td>
                  ))}
                  <td className="px-2 py-1 border">
                    <input
                      type="checkbox"
                      checked={checkedStates[subProgram]?.all || false}
                      onChange={(e) =>
                        handleAllCheckboxChange(subProgram, e.target.checked)
                      }
                    />
                  </td>
                </tr>
              ))}
            </React.Fragment>
          ))}
        </tbody>
      </table>

      {!readOnly && (
        <button
          className="p-2 bg-green-500 hover:bg-green-600 rounded-lg mt-8 text-white"
          type="button"
        >
          Lagre
        </button>
      )}
    </div>
  );
};

export default InvitedStudyFilter;
