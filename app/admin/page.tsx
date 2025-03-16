import { redirect } from "next/navigation";
import { createCaller } from "@/server/api/root";
import { createTRPCContext } from "@/server/api/trpc/init";
import { TRPCError } from "@trpc/server";
import AdminUserTable from "./components/AdminUserTable";
import { createClient } from "@/utils/supabase/server";

// Define the User type to match what AdminUserTable expects
type User = {
  id: string;
  role: string;
  created_at: string;
  auth_users: {
    email: string;
  } | null;
};

export default async function AdminDashboard() {
  // Direct Supabase client for authentication check
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    console.log("No user found, redirecting to sign-in");
    return redirect("/sign-in");
  }

  // Direct database check for admin role - this is our primary method now
  const { data: roleData, error: roleError } = await supabase
    .from("user_roles")
    .select("role")
    .eq("id", user.id)
    .single();

  console.log("Direct DB check - User ID:", user.id);
  console.log("Direct DB check - Role data:", roleData);
  console.log("Direct DB check - Error:", roleError);

  const isAdminDirectCheck = roleData?.role === "admin";
  console.log("Direct DB check - Is admin:", isAdminDirectCheck);

  // If not admin, redirect to unauthorized page
  if (!isAdminDirectCheck) {
    console.log("User is not an admin, redirecting to unauthorized");
    return redirect("/unauthorized");
  }

  try {
    // Try to use tRPC if possible
    console.log("Attempting to use tRPC for admin dashboard");
    const trpc = createCaller(await createTRPCContext());

    // Fetch users via tRPC
    const users = await trpc.admin.getUsers();
    console.log("Successfully fetched users via tRPC");

    return (
      <div className="container mx-auto py-10">
        <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">User Management</h2>

          <AdminUserTable users={users} />
        </div>
      </div>
    );
  } catch (error) {
    console.error("Error using tRPC:", error);

    // Fallback to direct database access
    console.log("Falling back to direct database access");

    // Fetch users directly
    const { data: rawUsers } = await supabase
      .from("user_roles")
      .select(
        `
        id,
        role,
        created_at,
        auth_users:id (email)
      `
      )
      .order("created_at", { ascending: false });

    // Transform the data to match the expected User type
    const users: User[] = (rawUsers || []).map((user) => ({
      id: user.id,
      role: user.role,
      created_at: user.created_at,
      auth_users:
        user.auth_users &&
        Array.isArray(user.auth_users) &&
        user.auth_users.length > 0
          ? { email: user.auth_users[0].email }
          : null,
    }));

    return (
      <div className="container mx-auto py-10">
        <h1 className="text-3xl font-bold mb-8">
          Admin Dashboard (Fallback Mode)
        </h1>

        <div className="bg-yellow-50 border border-yellow-200 text-yellow-700 px-4 py-3 rounded mb-6">
          <p>
            Note: Using direct database access as fallback due to tRPC
            authentication issues.
          </p>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-xl font-semibold mb-4">User Management</h2>

          <AdminUserTable users={users} />
        </div>
      </div>
    );
  }
}
