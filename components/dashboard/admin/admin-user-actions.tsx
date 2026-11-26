"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Monitor, MessageSquare, Shield, Trash2, MoreHorizontal } from "lucide-react";
import { UserManageModal } from "./user-manage-modal";
import { UserDeleteModal } from "./user-delete-modal";
import { UserMessageModal } from "./user-message-modal";

type User = {
  id: string;
  email: string;
  name?: string;
  plan_type?: string;
  status?: string;
};

export function AdminUserActions({ user }: { user: User }) {
  const router = useRouter();
  const [openMenu, setOpenMenu] = useState(false);
  const [manageUser, setManageUser] = useState<User | null>(null);
  const [deleteUser, setDeleteUser] = useState<User | null>(null);
  const [messageUser, setMessageUser] = useState<User | null>(null);

  const handleImpersonate = async (userId: string) => {
    try {
      const response = await fetch("/api/admin/users/impersonate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to impersonate user");
      }

      router.push(result.redirectUrl || "/dashboard");
      router.refresh();
    } catch (error: any) {
      alert(error.message || "Failed to impersonate user");
    }
  };

  const handleSuccess = () => {
    router.refresh();
  };

  return (
    <>
      <div className="relative" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={() => setOpenMenu(!openMenu)}
          className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-gray-600"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
        {openMenu && (
          <>
            <div
              className="fixed inset-0 z-10"
              onClick={() => setOpenMenu(false)}
            />
            <div className="absolute right-0 top-7 z-20 w-48 bg-white border border-gray-200 rounded-lg shadow-lg py-1 text-xs">
              <button
                onClick={() => {
                  setOpenMenu(false);
                  handleImpersonate(user.id);
                }}
                className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"
              >
                <Monitor className="h-3.5 w-3.5" /> Impersonate User
              </button>
              <button
                onClick={() => {
                  setOpenMenu(false);
                  setMessageUser(user);
                }}
                className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"
              >
                <MessageSquare className="h-3.5 w-3.5" /> Send Direct Message
              </button>
              <button
                onClick={() => {
                  setOpenMenu(false);
                  setManageUser(user);
                }}
                className="flex items-center gap-2 w-full px-3 py-2 hover:bg-gray-50 text-gray-700"
              >
                <Shield className="h-3.5 w-3.5" /> Manage Account
              </button>
              <div className="border-t border-gray-100 my-1" />
              <button
                onClick={() => {
                  setOpenMenu(false);
                  setDeleteUser(user);
                }}
                className="flex items-center gap-2 w-full px-3 py-2 hover:bg-red-50 text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete Account
              </button>
            </div>
          </>
        )}
      </div>

      {/* Modals */}
      <UserManageModal
        user={manageUser}
        open={!!manageUser}
        onClose={() => setManageUser(null)}
        onSuccess={handleSuccess}
      />
      <UserDeleteModal
        user={deleteUser}
        open={!!deleteUser}
        onClose={() => setDeleteUser(null)}
        onSuccess={handleSuccess}
      />
      <UserMessageModal
        user={messageUser}
        open={!!messageUser}
        onClose={() => setMessageUser(null)}
        onSuccess={handleSuccess}
      />
    </>
  );
}
