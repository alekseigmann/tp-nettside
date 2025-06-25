"use server"

import { trpc } from "@/server/api/trpc/server";




export default async function SupportPage() {

    const [supportcases] = await Promise.all([
        trpc.supportcase.getAll()
    ])

    if(!supportcases || supportcases.length === 0) {
        return <p>No support cases found.</p>;
    }

    return (
        <div>
            {supportcases.map((caseItem) => (
                <div key={caseItem.id} className="p-4 border-b">
                    <h2 className="text-xl font-semibold">{caseItem.title}</h2>
                    <p className="text-gray-600">{caseItem.description}</p>
                    <p className="text-sm text-gray-500">Status: {caseItem.status
                        ? "Open"
                        : "Closed"}</p>
                    <p className="text-sm text-gray-500">Created at: {new Date
                        (caseItem.created_at).toLocaleDateString()}</p>
                    <p className="text-sm text-gray-500">Last response: {caseItem.last_response
                        ? new Date(caseItem.last_response).toLocaleDateString()
                        : "No response yet"}</p>
                </div>
            ))}
        </div>
    );
}