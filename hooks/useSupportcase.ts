"use client";

import { trpc } from "@/server/api/trpc/client";

const useSupportcase = () => {
  const contactMutation = trpc.supportcase.submitInquiry.useMutation();

  const sendInquiry = async (data: {
    casetype: string;
    inquiry: string;
    student: string;
  }) => {
    return contactMutation.mutateAsync(data);
  };

  return {
    sendInquiry,
    success: contactMutation.isSuccess,
    error: contactMutation.error?.message ?? null,
  };
};

export default useSupportcase;
