import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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

interface ParticipantsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  registrations: Registration[];
  currentUserId?: string;
}

export function ParticipantsDialog({
  open,
  onOpenChange,
  registrations,
  currentUserId,
}: ParticipantsDialogProps) {
  const registeredParticipants = registrations.filter(
    (r) => r.status === "registered"
  );
  const waitlistParticipants = registrations.filter(
    (r) => r.status === "waitlist"
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle>Påmeldte deltakere</DialogTitle>
        </DialogHeader>
        <div className="max-h-[60vh] overflow-y-auto">
          <div className="space-y-4">
            {/* Registered participants */}
            <div>
              <h3 className="font-medium text-sm mb-2 text-gray-600">
                Påmeldte ({registeredParticipants.length})
              </h3>
              <div className="space-y-2">
                {registeredParticipants.map((registration) => {
                  const student = registration.Student;
                  const isCurrentUser =
                    currentUserId && student?.id === currentUserId;
                  const profileImage =
                    student?.profile_image_url || student?.avatar_url;
                  return (
                    <div
                      key={registration.id}
                      className={`flex items-center gap-3 p-2 rounded-md hover:bg-gray-50 ${
                        isCurrentUser ? "bg-blue-50" : ""
                      }`}
                    >
                      <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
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
                      <div>
                        <p className="font-medium">
                          {student?.firstname} {student?.surname}
                          {isCurrentUser && " (deg)"}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Waitlist participants */}
            {waitlistParticipants.length > 0 && (
              <div>
                <h3 className="font-medium text-sm mb-2 text-gray-600">
                  Venteliste ({waitlistParticipants.length})
                </h3>
                <div className="space-y-2">
                  {waitlistParticipants.map((registration) => {
                    const student = registration.Student;
                    const isCurrentUser =
                      currentUserId && student?.id === currentUserId;
                    const profileImage =
                      student?.profile_image_url || student?.avatar_url;
                    return (
                      <div
                        key={registration.id}
                        className={`flex items-center gap-3 p-2 rounded-md hover:bg-gray-50 ${
                          isCurrentUser ? "bg-blue-50" : ""
                        }`}
                      >
                        <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                          {profileImage ? (
                            <img
                              src={profileImage}
                              alt={`${student?.firstname} ${student?.surname}`}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-400 text-white text-lg font-medium">
                              {student?.firstname?.charAt(0) || "?"}
                            </div>
                          )}
                        </div>
                        <div>
                          <p className="font-medium">
                            {student?.firstname} {student?.surname}
                            {isCurrentUser && " (deg)"}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
