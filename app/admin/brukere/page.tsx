import React from "react";
import { redirect } from "next/navigation";
import { InternalRole } from "@/components/admin/users/AdminsDataTable";
import { createClient } from "@/utils/supabase/server";
import { isAdmin } from "@/utils/supabase/auth";
import { UserAdministrationPanel } from "../../../components/admin/users/UserAdministrationPanel";
import { createCaller } from "@/server/api/root";
import { createTRPCContext } from "@/server/api/trpc/init";

// Define the study program interface
interface StudyProgram {
  id: number;
  name: string;
  contact_email?: string | null;
  parent_group?: number | null;
}

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: { tab?: string };
}) {
  // Check if user is admin on the server
  const isUserAdmin = await isAdmin();
  if (!isUserAdmin) {
    redirect("/");
  }

  // Create a tRPC caller for server-side
  const context = await createTRPCContext({ headers: new Headers() });
  const caller = createCaller(context);

  // Get all students
  const allStudents = (await caller.students.getAll()) || [];

  // Get admin students
  const adminStudents = (await caller.students.getAdminStudents()) || [];

  // Get study programs
  const supabase = await createClient();
  const { data } = await supabase
    .from("Group")
    .select()
    .is("parent_group", null);

  // Ensure studyPrograms is an array
  const studyPrograms: StudyProgram[] = data || [];

  // Extract internal roles from admin students
  const internalRoles: Record<string, InternalRole | null> = {};
  adminStudents.forEach((admin: any) => {
    if (admin.internal_role) {
      internalRoles[admin.id] = admin.internal_role as InternalRole;
    } else {
      internalRoles[admin.id] = null;
    }
  });

  // Check the active tab from URL params
  const activeTab = searchParams.tab === "admins" ? "admins" : "studenter";

  // Filter configuration for the client component
  const filterConfig = [
    {
      id: "year",
      label: "Årstrinn",
      options: [
        { value: "all", label: "Alle årstrinn" },
        { value: "1", label: "1. årstrinn" },
        { value: "2", label: "2. årstrinn" },
        { value: "3", label: "3. årstrinn" },
        { value: "4", label: "4. årstrinn" },
        { value: "5", label: "5. årstrinn" },
      ],
    },
    {
      id: "studyProgram",
      label: "Studieprogram",
      options: [
        { value: "all", label: "Alle studieprogrammer" },
        ...studyPrograms.map((program) => ({
          value: program.id.toString(),
          label: program.name,
        })),
      ],
    },
  ];

  return (
    <div className="container mx-auto py-10 px-4">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold">Administrer brukere</h1>
          <p className="text-muted-foreground">
            Administrer studenter og administratorer
          </p>
        </div>
      </div>

      <UserAdministrationPanel
        allStudents={allStudents}
        adminStudents={adminStudents}
        internalRoles={internalRoles}
        studyPrograms={studyPrograms}
        filterConfig={filterConfig}
        initialTab={activeTab}
      />
    </div>
  );
}
