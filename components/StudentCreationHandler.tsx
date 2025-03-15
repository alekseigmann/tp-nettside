"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import useStudents from "@/hooks/useStudents";
import { createClient } from "@/utils/supabase/client";
import { Button } from "@/components/ui/button";
import { AlertCircle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useRouter } from "next/navigation";

export default function StudentCreationHandler() {
  const [userId, setUserId] = useState<string | null>(null);
  const [userData, setUserData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showRetry, setShowRetry] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasAttemptedCreation, setHasAttemptedCreation] = useState(false);
  const { createStudent, isCreatingStudent } = useStudents();
  const router = useRouter();

  // Fetch user data from Supabase on component mount
  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.auth.getUser();

        if (error || !data?.user) {
          console.log("No authenticated user found or error:", error);
          setIsLoading(false);
          return;
        }

        console.log("StudentCreationHandler - User data:", {
          id: data.user.id,
          email: data.user.email,
          metadata: data.user.user_metadata,
        });

        setUserId(data.user.id);
        setUserData(data.user.user_metadata);
        setIsLoading(false);
      } catch (error) {
        console.error("Unexpected error fetching user:", error);
        setIsLoading(false);
      }
    };

    fetchUserData();
  }, []);

  // Function to create student record
  const handleCreateStudent = async () => {
    if (!userId || !userData) {
      setError("Manglende brukerdata. Vennligst logg inn på nytt.");
      setShowRetry(true);
      return;
    }

    try {
      setShowRetry(false);
      setError(null);
      setHasAttemptedCreation(true);

      // Create student record using tRPC
      const result = await createStudent({
        userId,
        firstname: userData.firstname,
        surname: userData.surname,
        email: userData.email,
        year: userData.year,
        programId: userData.programId,
        specializationId: userData.specializationId,
      });

      if (result.success) {
        console.log(
          "StudentCreationHandler - Student record created successfully"
        );

        // Update user metadata to remove the pendingStudentCreation flag
        const supabase = createClient();
        await supabase.auth.updateUser({
          data: {
            pendingStudentCreation: false,
          },
        });

        // Show success toast
        toast.success("Studentprofil opprettet", {
          description: "Din studentprofil har blitt opprettet.",
        });

        // Redirect to dashboard
        setTimeout(() => {
          toast.message("Går til dashbord...");
          router.push("/dashboard");
        }, 2000);
      } else {
        console.error(
          "StudentCreationHandler - Failed to create student:",
          result.message
        );
        setError(result.message || "Feil ved oppretting av studentprofil");
        setShowRetry(true);
        setHasAttemptedCreation(false);
        toast.error("Feil ved oppretting av studentprofil", {
          description: result.message,
        });
      }
    } catch (error: any) {
      console.error("StudentCreationHandler - Error creating student:", error);
      setError(error.message || "En uventet feil oppstod. Prøv igjen senere.");
      setShowRetry(true);
      setHasAttemptedCreation(false);
      toast.error("Feil ved oppretting av studentprofil", {
        description: "En uventet feil oppstod. Prøv igjen senere.",
      });
    }
  };

  // Check if we need to create a student record
  useEffect(() => {
    const createStudentIfNeeded = async () => {
      if (
        isLoading ||
        !userId ||
        !userData ||
        isCreatingStudent ||
        hasAttemptedCreation
      ) {
        return;
      }

      // Check if we need to create a student record
      if (userData.pendingStudentCreation) {
        console.log(
          "StudentCreationHandler - Creating student record via tRPC"
        );
        setHasAttemptedCreation(true);
        await handleCreateStudent();
      }
    };

    createStudentIfNeeded();
  }, [userId, userData, isLoading, isCreatingStudent, hasAttemptedCreation]);

  // If there's an error and we need to retry, show an alert with retry button
  if (showRetry && error) {
    return (
      <div className="fixed bottom-4 right-4 z-50 max-w-md">
        <Alert variant="destructive" className="mb-4">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Feil ved oppretting av studentprofil</AlertTitle>
          <AlertDescription className="mt-2">
            {error}
            <div className="mt-4">
              <Button
                onClick={handleCreateStudent}
                disabled={isCreatingStudent}
                className="w-full"
              >
                {isCreatingStudent ? "Oppretter..." : "Prøv igjen"}
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // This component is usually invisible
  return null;
}
