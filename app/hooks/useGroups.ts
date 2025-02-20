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

  return {
    data: getAllGroups.data,
    isLoading: getAllGroups.isLoading,
    getGroupById,
    getParentById,
    getChildrenById,
    createGroup,
  };
};

export default useGroups;
