import type { Database as DB } from "@/app/lib/database.types";

type Student = DB["public"]["Tables"]["students"]["rows"];
type Company = DB["public"]["Tables"]["companies"]["rows"];
type Jobad = DB["public"]["Tables"]["jobads"]["rows"];
type Events = DB["public"]["Tables"]["events"]["rows"];
type Tpmember = DB["public"]["Tables"]["tp_members"]["rows"];
type CompanyContact = DB["public"]["Tables"]["company_contact_person"]["rows"];
type Comment = DB["public"]["Tables"]["comments"]["rows"];
type SupportCase = DB["public"]["Tables"]["support_cases"]["rows"];
