"use client";
import { trpc } from "@/server/api/trpc/client";
import { toast } from "sonner";
import type { Student } from "@/app/global";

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

  const getStudent = (userId: string) => {
    return trpc.students.getProfile.useQuery(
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

  const createStudent = async (data: Student) => {
    if (!data.firstname || !data.surname || !data.email || !data.year) {
      return toast.error("Ufullstendig informasjon", {
        description: "Fornavn, etternavn, e-post og årstall må være fylt ut.",
      });
    }
    return createStudentMutation.mutateAsync({
      userId: data.id,
      firstname: data.firstname,
      surname: data.surname,
      email: data.email,
      year: data.year,
    });
  };

  return {
    checkStudentExists,
    createStudent,
    getStudent,
    isCreatingStudent: createStudentMutation.isPending,
  };
}
