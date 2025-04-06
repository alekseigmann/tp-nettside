"use client";

import { JobadForm } from "@/components/forms/JobadForm";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { trpc } from "@/server/api/trpc/client";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function EditJobadPage({ params }: { params: { id: string } }) {
    const router = useRouter();
    const jobadId = params.id;

    // Fetch the job ad data
    const { data: jobad, isLoading: jobadLoading } = trpc.jobs.getOne.useQuery(jobadId);

    // Fetch companies for the dropdown
    const { data: companies, isLoading: companiesLoading } = trpc.companies.getAll.useQuery();

    const isLoading = companiesLoading || jobadLoading;

    // Show skeleton loading state if data is still loading
    if (isLoading) {
        return (
            <div className="container mx-auto py-8 px-4">
                <div className="mb-6">
                    <Link href="/karriere">
                        <Button
                            variant="ghost"
                            className="flex items-center gap-2 pl-0 hover:pl-2 transition-all"
                        >
                            <ArrowLeft size={18} />
                            Tilbake til karriere
                        </Button>
                    </Link>
                </div>

                <div className="max-w-4xl mx-auto">
                    <Skeleton className="h-10 w-1/3 mb-8" />
                    <div className="space-y-6">
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-64 w-full" />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Skeleton className="h-12 w-full" />
                            <Skeleton className="h-12 w-full" />
                        </div>
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-full" />
                        <Skeleton className="h-12 w-1/4" />
                    </div>
                </div>
            </div>
        );
    }

    // If job ad not found
    if (!jobad) {
        return (
            <div className="container mx-auto py-8 px-4">
                <div className="mb-6">
                    <Link href="/karriere">
                        <Button
                            variant="ghost"
                            className="flex items-center gap-2 pl-0 hover:pl-2 transition-all"
                        >
                            <ArrowLeft size={18} />
                            Tilbake til karriere
                        </Button>
                    </Link>
                </div>
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-3xl font-bold mb-8 text-red-600">
                        Stillingsannonse ikke funnet
                    </h1>
                </div>
            </div>
        );
    }

    // Convert string dates to Date objects for the form
    const formDefaultValues = {
        ...jobad,
        deadline: jobad.deadline ? new Date(jobad.deadline) : undefined,
    };

    return (
        <div className="container mx-auto py-8 px-4">
            <div className="mb-6">
                <Link href="/karriere">
                    <Button
                        variant="ghost"
                        className="flex items-center gap-2 pl-0 hover:pl-2 transition-all"
                    >
                        <ArrowLeft size={18} />
                        Tilbake til karriere
                    </Button>
                </Link>
            </div>

            <div className="max-w-4xl mx-auto">
                <h1 className="text-3xl font-bold mb-8 text-tpBlue">
                    Rediger stillingsannonse
                </h1>

                <JobadForm
                    companies={companies || []}
                    initialData={formDefaultValues}
                    isEditing={true}
                />
            </div>
        </div>
    );
} 