"use client";
import { trpc } from "@/server/api/trpc/client";
import { CreateGroupSchema } from "@/schemas";
import { z } from "zod";

const useGroups = () => {
  const getAllGroups = trpc.groups.getAll.useQuery();

  const getGroupById = (id: number) => {
    return trpc.groups.getById.useQuery({ id });
  };

  const getParentById = (id: number) => {
    return trpc.groups.getParentById.useQuery({ id });
  };

  const getChildrenById = (id: number) => {
    return trpc.groups.getChildrenById.useQuery({ id });
  };

  const createGroup = () => {
    return trpc.groups.create.useMutation();
  };

  // Get all study programs (top-level groups)
  const getStudyPrograms = () => {
    return trpc.groups.getStudyPrograms.useQuery(undefined, {
      staleTime: 1000 * 60 * 5, // 5 minutes
    });
  };

  // Get specializations for a study program
  const getSpecializations = (programId: number) => {
    return trpc.groups.getSpecializations.useQuery(
      { id: programId },
      {
        enabled: !!programId,
        staleTime: 1000 * 60 * 5, // 5 minutes
      }
    );
  };

  return {
    data: getAllGroups.data,
    isLoading: getAllGroups.isLoading,
    getGroupById,
    getParentById,
    getChildrenById,
    createGroup,
    getStudyPrograms,
    getSpecializations,
  };
};

export default useGroups;
