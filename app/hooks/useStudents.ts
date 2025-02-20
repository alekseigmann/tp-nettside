"use client";
import { trpc } from "@/server/api/trpc/client";

const useStudents = () => {
  const getAllStudents = trpc.students.getAll.useQuery();
  return {
    data: getAllStudents.data,
    studentsLoading: getAllStudents.isLoading,
  };
};

export default useStudents;
