import TpmembersList from "@/app/components/admin/TpmembersList";
import { createClient } from "@/utils/supabase/server";

export default async function Tpmembers() {
  const supabase = createClient();

  const { data: tpmembers, error: tpmemberserror } = await supabase
    .from("TPMember")
    .select("*");

  const { data: students, error: studentserror } = await supabase
    .from("Student")
    .select("*");

  const { data: user, error: usererror } = await supabase.auth.getUser();

  if (tpmemberserror || studentserror || usererror) {
    return tpmemberserror || studentserror;
  }

  return (
    <div className="flex flex-col min-h-screen max-w-screen">
      <TpmembersList
        tpmembers={tpmembers}
        students={students}
        user={user.user}
      />
    </div>
  );
}
