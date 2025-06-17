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

export interface Event {
  id: string;
  title: string;
  description?: string;
  start_time?: string;
  end_time?: string;
  image_url?: string;
  location?: string;
  registration_link?: string;
  responsible?: string;
  company?: string;
  restaurant?: string;
  [key: string]: any;
}

export interface Company {
  org_number: string;
  name: string;
  logo_url?: string;
  website?: string;
  [key: string]: any;
}

export interface JobListing {
  id?: string;
  header?: string;
  description?: string;
  company: number | string; // org_number of the company
  search_url?: string;
  deadline?: string;
  location?: string;
  position?: string;
  industry?: string[] | any;
  contact_info?: string;
  year_level?: number[] | any;
  created_at?: string;
  [key: string]: any;
}
