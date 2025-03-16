import { Mail, Phone } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface TeamMember {
  id: string;
  name: string | null;
  position: string;
  created_at: string;
  phone: string | null;
  picture_url: string | null;
  tp_mail: string | null;
}

interface TeamSectionProps {
  members: TeamMember[];
}

export function TeamSection({ members }: TeamSectionProps) {
  // Get initials from name
  const getInitials = (name: string | null) => {
    if (!name) return "TP";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <section className="py-20 bg-muted/30" id="team">
      <div className="max-w-screen-xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col items-center text-center mb-16">
          <p className="font-semibold">Vårt team</p>
          <h2 className="my-6 text-pretty text-3xl font-bold lg:text-4xl">
            Møt våre engasjerte studenter
          </h2>
          <p className="mb-8 max-w-3xl text-muted-foreground lg:text-lg">
            Teknologiporten består og drives av omtrent 40 frivillige og
            engasjerte studenter fra de ulike linjeforeningene ved
            IV-fakultetet.
          </p>
        </div>

        <div className="grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-4">
          {members.map((member) => (
            <div
              key={member.id}
              className="flex flex-col items-center text-center"
            >
              <Avatar className="mb-4 size-20 md:mb-5 lg:size-24">
                <AvatarImage
                  src={member.picture_url || undefined}
                  alt={member.name || "Medlem"}
                />
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {getInitials(member.name)}
                </AvatarFallback>
              </Avatar>
              <p className="font-medium">{member.name || "Medlem"}</p>
              <p className="text-muted-foreground">
                {member.position || "Student"}
              </p>

              <div className="mt-2 flex gap-4 justify-center">
                {member.phone && (
                  <div className="flex items-center text-muted-foreground">
                    <Phone className="size-4 mr-1" />
                    <span className="text-sm">{member.phone}</span>
                  </div>
                )}

                {member.tp_mail && (
                  <div className="flex items-center text-muted-foreground">
                    <Mail className="size-4 mr-1" />
                    <a
                      href={`mailto:${member.tp_mail}`}
                      className="text-sm hover:text-primary"
                    >
                      {member.tp_mail}
                    </a>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
