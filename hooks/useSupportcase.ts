"use client";

import { trpc } from "@/server/api/trpc/client";

const useSupportcase = () => {
  const contactMutation = trpc.supportcase.submitInquiry.useMutation();

  const sendInquiry = async (data: {
    casetype: string;
    inquiry: string;
    student: string;
  }) => {
    return contactMutation.mutateAsync({
      inquiry: data.inquiry ?? null,
      last_response: null,
      status: null,
      student: data.student ?? null,
      type: data.casetype ?? null,
    });
  };

  return {
    sendInquiry,
    success: contactMutation.isSuccess,
    error: contactMutation.error?.message ?? null,
  };
};

export default useSupportcase;
