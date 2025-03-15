"use client";
import { trpc } from "@/server/api/trpc/client";

const useMemberships = () => {
  // Get all memberships for a student
  const getMembershipsByStudent = (studentId: string) => {
    return trpc.memberships.getByStudent.useQuery(
      { student: studentId },
      {
        enabled: !!studentId,
      }
    );
  };

  // Create a new membership
  const createMembership = () => {
    return trpc.memberships.create.useMutation();
  };

  // Assign a student to a study program and optional specialization
  const assignStudyProgram = () => {
    return trpc.memberships.assignStudyProgram.useMutation();
  };

  return {
    getMembershipsByStudent,
    createMembership,
    assignStudyProgram,
  };
};

export default useMemberships;
