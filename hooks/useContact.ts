"use client";

import { trpc } from "@/server/api/trpc/client";

const useContact = () => {
  const contactMutation = trpc.contact.submitInquiry.useMutation();

const sendInquiry = async (data: {
    email: string;
    casetype: string;
    inquiry: string;
}) => {
    return contactMutation.mutateAsync(data);
};

return {
    sendInquiry,
    success: contactMutation.isSuccess,
    error: contactMutation.error?.message ?? null,
};
};

export default useContact;