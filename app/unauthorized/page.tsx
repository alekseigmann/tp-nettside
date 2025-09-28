export const dynamic = "force-dynamic";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4">
      <div className="max-w-md w-full space-y-8 text-center">
        <div>
          <h1 className="text-4xl font-bold text-red-600">Access Denied</h1>
          <p className="mt-4 text-lg text-gray-600">
            You don't have permission to access this page. This area is
            restricted to administrators only.
          </p>
        </div>
        <div className="mt-8 space-y-4">
          <Button asChild className="w-full">
            <Link href="/">Return to Home</Link>
          </Button>
          <p className="text-sm text-gray-500">
            If you believe you should have access to this page, please contact
            the system administrator.
          </p>
        </div>
      </div>
    </div>
  );
}
