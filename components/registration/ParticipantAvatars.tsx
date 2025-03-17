interface Registration {
  id: string;
  status: string;
  Student?: {
    id: string;
    firstname: string;
    surname: string;
    profile_image_url?: string;
    avatar_url?: string;
  };
}

interface ParticipantAvatarsProps {
  registrations: Registration[];
  currentUserId?: string;
  onAvatarClick: () => void;
}

export function ParticipantAvatars({
  registrations,
  currentUserId,
  onAvatarClick,
}: ParticipantAvatarsProps) {
  const registeredParticipants = registrations.filter(
    (r) => r.status === "registered"
  );

  return (
    <>
      <div
        className="flex flex-wrap gap-2 mb-3 cursor-pointer"
        onClick={onAvatarClick}
      >
        {registeredParticipants.slice(0, 10).map((registration) => {
          const student = registration.Student;
          const isCurrentUser = currentUserId && student?.id === currentUserId;
          const profileImage =
            student?.profile_image_url || student?.avatar_url;
          return (
            <div
              key={registration.id}
              className={`relative w-12 h-12 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center ${
                isCurrentUser ? "ring-2 ring-tpBlue" : ""
              }`}
            >
              {profileImage ? (
                <img
                  src={profileImage}
                  alt={`${student?.firstname} ${student?.surname}`}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-tpBlue text-white text-lg font-medium">
                  {student?.firstname?.charAt(0) || "?"}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <p
        className="text-gray-700 mb-4 cursor-pointer hover:underline"
        onClick={onAvatarClick}
      >
        {registeredParticipants
          .slice(0, 2)
          .map((r) => `${r.Student?.firstname || "Ukjent"}`)
          .join(", ")}
        {registeredParticipants.length > 2 &&
          ` og ${registeredParticipants.length - 2} andre er påmeldt`}
      </p>
    </>
  );
}
