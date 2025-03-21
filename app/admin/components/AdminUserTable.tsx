"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { trpc } from "@/server/api/trpc/client";

type User = {
  id: string;
  role: string;
  created_at: string;
  auth_users: {
    email: string;
  } | null;
};

export default function AdminUserTable({ users }: { users: User[] }) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState<string | null>(null);

  // Use tRPC mutations
  const promoteUser = trpc.admin.promoteToAdmin.useMutation({
    onSuccess: () => {
      router.refresh();
    },
  });

  const demoteUser = trpc.admin.demoteToUser.useMutation({
    onSuccess: () => {
      router.refresh();
    },
  });

  const handlePromote = async (userId: string) => {
    setIsLoading(userId);
    try {
      await promoteUser.mutateAsync({ userId });
    } catch (error) {
      console.error("Failed to promote user:", error);
      alert("Failed to promote user. See console for details.");
    } finally {
      setIsLoading(null);
    }
  };

  const handleDemote = async (userId: string) => {
    setIsLoading(userId);
    try {
      await demoteUser.mutateAsync({ userId });
    } catch (error) {
      console.error("Failed to demote user:", error);
      alert("Failed to demote user. See console for details.");
    } finally {
      setIsLoading(null);
    }
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-3 text-left">User ID</th>
            <th className="border p-3 text-left">Email</th>
            <th className="border p-3 text-left">Role</th>
            <th className="border p-3 text-left">Created At</th>
            <th className="border p-3 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {users && users.length > 0 ? (
            users.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="border p-3">{user.id}</td>
                <td className="border p-3">
                  {user.auth_users?.email || "N/A"}
                </td>
                <td className="border p-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs ${
                      user.role === "admin"
                        ? "bg-purple-100 text-purple-800"
                        : "bg-blue-100 text-blue-800"
                    }`}
                  >
                    {user.role}
                  </span>
                </td>
                <td className="border p-3">
                  {new Date(user.created_at).toLocaleString()}
                </td>
                <td className="border p-3">
                  {user.role === "admin" ? (
                    <button
                      onClick={() => handleDemote(user.id)}
                      disabled={isLoading === user.id}
                      className="text-red-600 hover:text-red-800 text-sm disabled:opacity-50"
                    >
                      {isLoading === user.id
                        ? "Processing..."
                        : "Demote to User"}
                    </button>
                  ) : (
                    <button
                      onClick={() => handlePromote(user.id)}
                      disabled={isLoading === user.id}
                      className="text-green-600 hover:text-green-800 text-sm disabled:opacity-50"
                    >
                      {isLoading === user.id
                        ? "Processing..."
                        : "Promote to Admin"}
                    </button>
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={5} className="border p-3 text-center text-gray-500">
                No users found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
