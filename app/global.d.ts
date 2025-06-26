import type { Database as DB } from "@/lib/database.types";

type Student = DB["public"]["Tables"]["Student"]["Row"];
type Company = DB["public"]["Tables"]["Company"]["Row"];
type JobListing = DB["public"]["Tables"]["JobListing"]["Row"];
type Event = DB["public"]["Tables"]["Event"]["Row"] & {
  Company?: Company | null;
  Student?: Student | null;
};
type TPMember = DB["public"]["Tables"]["TPMember"]["Row"];
type CompanyContactPerson =
  DB["public"]["Tables"]["CompanyContactPerson"]["Row"];
type Comment = DB["public"]["Tables"]["Comment"]["Row"];
type SupportCase = DB["public"]["Tables"]["SupportCase"]["Row"];
type Pool = DB["public"]["Tables"]["Pool"]["Row"];
type Event = DB["public"]["Tables"]["Event"]["Row"];
type Company = DB["public"]["Tables"]["Company"]["Row"];
type JobListing = DB["public"]["Tables"]["JobListing"]["Row"];
type Registration = DB["public"]["Tables"]["Registration"]["Row"];
type Group = DB["public"]["Tables"]["Group"]["Row"];
type SupportMessage = DB["public"]["Tables"]["SupportMessage"]["Row"];

