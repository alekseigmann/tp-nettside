"use client";
import { trpc } from "@/server/api/trpc/client";
import { useEffect } from "react";
import { toast } from "sonner";

interface StudentData {
  userId: string;
  firstname: string;
  surname: string;
  email: string;
  year: number;
  programId?: number;
  specializationId?: number;
}

export default function useStudents() {
  // Check if a student record exists for a user
  const checkStudentExists = (userId: string) => {
    return trpc.students.checkExists.useQuery(
      { userId },
      {
        enabled: !!userId,
        retry: 1,
        staleTime: 1000 * 60 * 5, // 5 minutes
      }
    );
  };

  // Create a student record
  const createStudentMutation = trpc.students.createStudent.useMutation({
    onSuccess: (data) => {
      if (data.success) {
        toast.success("Studentprofil opprettet", {
          description: "Din studentprofil har blitt opprettet.",
        });
      } else {
        toast.error("Feil ved oppretting av studentprofil", {
          description: data.message,
        });
      }
    },
    onError: (error) => {
      toast.error("Feil ved oppretting av studentprofil", {
        description: error.message,
      });
    },
  });

  const createStudent = async (data: StudentData) => {
    return createStudentMutation.mutateAsync(data);
  };

  return {
    checkStudentExists,
    createStudent,
    isCreatingStudent: createStudentMutation.isPending,
  };
}
