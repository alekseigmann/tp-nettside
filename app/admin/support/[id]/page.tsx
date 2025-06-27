"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { trpc } from "@/server/api/trpc/client";



export default function SupportCasePage() {
  const params = useParams();
  const router = useRouter();
  const caseId = params.id as string;

  const [isAddCommentDialogOpen, setIsAddCommentDialogOpen] = useState(false);
  const [newComment, setNewComment] = useState("");

//   tRPC queries and mutations - we trust middleware handles auth
//   const { data: supportCase } = trpc.supportcase.getOne.useQuery(caseId);
//   const { data: comments, refetch: refetchComments } = trpc.supportcase.getComments.useQuery(caseId);

//   const addCommentMutation = trpc.supportcase.addComment.useMutation({
//     onSuccess: () => {
//       refetchComments();
//       setIsAddCommentDialogOpen(false);
//       setNewComment("");
//       toast.success("Kommentar lagt til");
//     },
//     onError: (error) => {
//       toast.error(`Feil ved lagring av kommentar: ${error.message}`);
//     },
//   });

//   const handleAddComment = () => {
//     if (newComment.trim() === "") return;
//     addCommentMutation.mutate({ caseId, content: newComment });
//   };

  return (
    <div>
        {caseId}
    </div>
  )
};