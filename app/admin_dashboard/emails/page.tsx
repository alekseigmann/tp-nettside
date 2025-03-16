"use client";

import { EmailFilter } from "@/components/ui/email-filter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RotateCcw } from "lucide-react";

// Sample email data
const sampleEmails = [
  {
    id: 1,
    sender: "John Doe",
    subject: "Meeting reminder for tomorrow",
    date: "10:30 AM",
    content:
      "Don't forget our meeting at 2 PM tomorrow in the conference room.",
    hasAttachments: false,
  },
  {
    id: 2,
    sender: "Jane Smith",
    subject: "Project update: New features",
    date: "Yesterday",
    content:
      "I've completed the new features we discussed. Please review when you have time.",
    hasAttachments: true,
  },
  {
    id: 3,
    sender: "Support Team",
    subject: "Your ticket #12345 has been resolved",
    date: "Mar 15",
    content:
      "We've resolved your support ticket. Please let us know if you need further assistance.",
    hasAttachments: false,
  },
  {
    id: 4,
    sender: "Marketing Department",
    subject: "New campaign materials",
    date: "Mar 14",
    content: "Here are the new marketing materials for the upcoming campaign.",
    hasAttachments: true,
  },
];

export default function EmailsPage() {
  const [filter, setFilter] = useState("");
  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    "sender",
    "subject",
  ]);

  const handleFilterChange = (
    newFilter: string,
    newSelectedColumns: string[]
  ) => {
    setFilter(newFilter);
    setSelectedColumns(newSelectedColumns);
  };

  const resetFilters = () => {
    setFilter("");
    setSelectedColumns(["sender", "subject"]);
  };

  // Filter emails based on the search term and selected columns
  const filteredEmails = sampleEmails.filter((email) => {
    if (!filter) return true;

    const lowerFilter = filter.toLowerCase();

    return (
      (selectedColumns.includes("sender") &&
        email.sender.toLowerCase().includes(lowerFilter)) ||
      (selectedColumns.includes("subject") &&
        email.subject.toLowerCase().includes(lowerFilter)) ||
      (selectedColumns.includes("date") &&
        email.date.toLowerCase().includes(lowerFilter)) ||
      (selectedColumns.includes("content") &&
        email.content.toLowerCase().includes(lowerFilter)) ||
      (selectedColumns.includes("attachments") &&
        email.hasAttachments &&
        "attachments".includes(lowerFilter))
    );
  });

  return (
    <div className="min-h-screen p-4">
      <h1 className="flex flex-row w-full items-center justify-center text-3xl font-semi m-10">
        Emails
      </h1>

      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <EmailFilter
            onFilterChange={handleFilterChange}
            className="flex-1"
            value={filter}
            selectedFilters={selectedColumns}
          />

          {(filter ||
            selectedColumns.length !== 2 ||
            !selectedColumns.includes("sender") ||
            !selectedColumns.includes("subject")) && (
            <Button
              variant="outline"
              className="ml-2 bg-white border-gray-200 hover:bg-gray-50"
              onClick={resetFilters}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          )}
        </div>

        <div className="bg-white rounded-lg p-4 border border-gray-200 mt-4">
          <div className="flex justify-between items-center mb-4">
            <p className="text-gray-500">
              {filter
                ? `Filtering emails with: "${filter}" in columns: ${selectedColumns.join(", ")}`
                : "No filter applied"}
            </p>
            <p className="text-sm text-gray-500">
              {filteredEmails.length} of {sampleEmails.length} emails
            </p>
          </div>

          {/* Email list */}
          <div className="mt-4 space-y-2">
            {filteredEmails.length > 0 ? (
              filteredEmails.map((email) => (
                <div
                  key={email.id}
                  className="p-3 border border-gray-100 rounded-md hover:bg-gray-50"
                >
                  <div className="flex justify-between">
                    <span className="font-medium">{email.sender}</span>
                    <span className="text-sm text-gray-500">{email.date}</span>
                  </div>
                  <div className="text-sm text-gray-700">{email.subject}</div>
                  <div className="text-xs text-gray-500 mt-1 truncate">
                    {email.content}
                  </div>
                  {email.hasAttachments && (
                    <div className="text-xs text-blue-500 mt-1">
                      📎 Attachments
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center text-gray-500 py-4">
                No emails match your filter
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
