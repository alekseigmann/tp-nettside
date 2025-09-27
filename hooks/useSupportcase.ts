"use client";

import { trpc } from "@/server/api/trpc/client";

const useSupportcase = () => {
  const contactMutation = trpc.supportcase.create.useMutation();

  const sendInquiry = async (data: {
    casetype: string;
    inquiry: string;
    student: string;
  }) => {
    return contactMutation.mutateAsync({
      inquiry: data.inquiry ?? null,
      last_response: null,
      resolved: false,
      student: data.student ?? null,
      type: data.casetype ?? null,
      update: false,
    });
  };

  return {
    sendInquiry,
    success: contactMutation.isSuccess,
    error: contactMutation.error?.message ?? null,
  };
};

export default useSupportcase;
