import type { Database as DB } from "@/lib/database.types";

type Tables = DB["public"]["Tables"];
type Enums = DB["public"]["Enums"];

type Student = Tables["Student"]["Row"];
type Company = Tables["Company"]["Row"];
type JobListing = Tables["JobListing"]["Row"];
type Event = Tables["Event"]["Row"] & {
  Company?: Company | null;
  Student?: Student | null;
};
type TPMember = Tables["TPMember"]["Row"];
type CompanyContactPerson = Tables["CompanyContactPerson"]["Row"];
type Comment = Tables["Comment"]["Row"];
type SupportCase = Tables["SupportCase"]["Row"];
type Pool = Tables["Pool"]["Row"];
type Registration = Tables["Registration"]["Row"];
type Group = Tables["Group"]["Row"];

type InternalRole = Tables["internal_roles"]["Row"] & {
  board: boolean | null;
};

type InternalRoleMember = {
  studentId: string;
  firstname: string | null;
  surname: string | null;
  email: string | null;
  profileImageUrl: string | null;
  role: Enums["internal_role"] | null;
  board: boolean | null;
  phone: string | null;
};
