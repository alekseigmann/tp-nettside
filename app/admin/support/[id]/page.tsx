"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import { trpc } from "@/server/api/trpc/client";
import { Button } from "@/components/ui/button";
import { set } from "lodash";

const predefinedReplies = [
  "Hei! Jeg har åpnet slik at du kan velge riktig linje fra 'min profil'. Om det skulle være noe mer du lurer på, ikke nøl med å ta kontakt :)",
  "Hello, I have now opened so you can change your study line.",
  `Hei, Det er bedriften selv som bestemmer hvilke linjer og årstrinn som skal inviteres.`,
];

export default function SupportCasePage() {
  const params = useParams();
  const caseId = params.id as string;
  const sendEmail = trpc.email.sendnewrespond.useMutation();
  const router = useRouter();

  const [newComment, setNewComment] = useState("");

  const { data: supportCase } = trpc.supportcase.getWithStudent.useQuery(
    Number.parseInt(caseId)
  );
  const { data: comments, refetch: refetchComments } =
    trpc.supportmessage.getByCase.useQuery(Number.parseInt(caseId));

  const addCommentMutation = trpc.supportmessage.create.useMutation({
    onSuccess: () => {
      refetchComments();
      setNewComment("");
      toast.success("Kommentar lagt til");
    },
    onError: (error) => {
      toast.error(`Feil ved lagring av kommentar: ${error.message}`);
    },
  });

  const markAsResolvedMutation = trpc.supportcase.update.useMutation({
    onSuccess: () => {
      toast.success("Saken er nå markert som løst");
      router.push("/admin/support");
    },
    onError: (error) => {
      toast.error(`Feil ved oppdatering av saken: ${error.message}`);
    },
  });

  const openStudySelectionMutation =
    trpc.students.resetLastYearChange.useMutation({
      onSuccess: () => {
        toast.success("Studievalg åpnet for endring");
      },
      onError: (error) => {
        toast.error(`Feil ved åpning av studievalg: ${error.message}`);
      },
    });

  const openMembershitpMutation =
    trpc.memberships.resetLastChangedByStudentId.useMutation({
      onSuccess: () => {
        toast.success("Medlemskap åpnet for endring");
      },
      onError: (error) => {
        toast.error(`Feil ved åpning av medlemskap: ${error.message}`);
      },
    });

  const handleAddComment = () => {
    if (!newComment.trim() || !supportCase?.student?.email) return;

    addCommentMutation.mutate(
      {
        support_case: Number.parseInt(caseId),
        is_admin: true,
        text: newComment.trim(),
      },
      {
        onSuccess: async () => {
          try {
            await sendEmail.mutateAsync({
              to: supportCase.student.email,
              subject: "Du har fått et svar på supportsaken din",
              userName: supportCase.student.firstname || "student",
              caseType: supportCase.type || "Ukjent",
              inquiry: newComment.trim(),
            });

            toast.success("Kommentar og epost sendt");
          } catch (emailError) {
            console.error("Email sending failed:", emailError);
            toast.error("Kommentar lagt til, men eposten ble ikke sendt");
          }

          refetchComments();
          setNewComment("");
        },
        onError: (error) => {
          toast.error(`Feil ved lagring av kommentar: ${error.message}`);
        },
      }
    );
  };

  const handleResolveCase = () => {
    if (!supportCase) return;
    const supportcase = {
      ...supportCase,
      student: supportCase.student.id,
      resolved: true, // Assuming status true means resolved
    };
    markAsResolvedMutation.mutate({
      id: supportCase.id,
      data: supportcase,
    });
  };

  const handleOpenStudySelection = () => {
    if (!supportCase) return;
    openStudySelectionMutation.mutate({
      id: supportCase.student.id,
    });
    openMembershitpMutation.mutate({
      studentId: supportCase.student.id,
    });
    toast.success("Studievalg og medlemskap åpnet for endring");
  };

  const insertPredefinedReply = (text: string) => {
    setNewComment(text);
  };

  if (!supportCase) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 p-8">
      {/* Left: Case Details and Comments */}
      <div className="lg:col-span-2 space-y-6">
        <div>
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Supportsak #{supportCase.id}</h1>
            <div className="flex gap-2">
              <Button onClick={handleResolveCase} className="bg-tpGreen">
                Marker som løst
              </Button>
              <Button onClick={handleOpenStudySelection} className="bg-tpBlue">
                Åpne studievalg
              </Button>
            </div>
          </div>
          <div className="mt-4 p-4 border bg-white rounded-xl shadow-sm space-y-1">
            <p>
              <strong>Type:</strong> {supportCase.type}
            </p>
            <p>
              <strong>Status:</strong> {supportCase.status ? "Løst" : "Åpen"}
            </p>
            <p>
              <strong>Opprettet:</strong>{" "}
              {new Date(supportCase.created_at).toLocaleString()}
            </p>
            <p>
              <strong>Henvendelse:</strong> {supportCase.inquiry}
            </p>
            <p>
              <strong>Student ID:</strong> {supportCase.student.firstname}
            </p>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-2">Meldinger</h2>
          <div className="space-y-3">
            {comments
              ?.sort(
                (a, b) =>
                  new Date(b.created_at).getTime() -
                  new Date(a.created_at).getTime()
              )
              .map((msg) => (
                <div key={msg.id} className="border p-3 rounded-md bg-gray-50">
                  <p className="text-sm text-gray-500">
                    {new Date(msg.created_at).toLocaleString()}
                  </p>
                  <p className="mt-1">{msg.text}</p>
                  <p className="text-xs text-gray-400">
                    {msg.is_admin ? "Admin" : "Student"}
                  </p>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Right: Add Comment and Predefined Replies */}
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold mb-2">Legg til kommentar</h3>
          <textarea
            className="w-full p-2 border rounded-md"
            rows={5}
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
          />
          <Button onClick={handleAddComment} className="mt-2 w-full">
            Send kommentar
          </Button>
        </div>

        <div>
          <h3 className="text-lg font-semibold mb-2">Lagrede svar</h3>
          <div className="space-y-2">
            {predefinedReplies.map((reply, idx) => (
              <button
                key={idx}
                onClick={() => insertPredefinedReply(reply)}
                className="text-left w-full border p-3 rounded-md bg-gray-100 hover:bg-gray-200 text-sm"
              >
                {reply}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
