import { Company } from "@/app/global";
import { JobadForm } from "@/components/forms/JobadForm";
import { useRouter } from "next/navigation";


type NewjobadProps = {
    params: { id: string }; // Route parameters are provided here
};

const Newjobad = ({ params }: NewjobadProps) => {
    const { id } = params; // Extract the 'id' from the route

    return (
        <div className="flex flex-col w-full min-h-screen m-4 items-center">
            <h1 className="text-2xl mb-8">Ny stillingsannonse</h1>
            <div className="flex w-full justify-center">
                <JobadForm company={id} /> {/* Pass 'id' to your client component */}
            </div>
        </div>
    );
};

export default Newjobad;