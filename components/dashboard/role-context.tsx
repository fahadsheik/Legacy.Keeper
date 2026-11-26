"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from "react";
import { getPocketBase } from "@/lib/pocketbase/client"

export type CurrentRole = {
  id: string;
  name: string;
  description?: string;
  relatedUser?: {
    id: string;
    name: string | null;
    email: string | null;
  };
  accessCategories?: string[];
  user?: {
    email: string | null;
    name: string | null;
  };
};

type RoleContextType = {
  currentRole: CurrentRole | null;
  setCurrentRole: (role: CurrentRole | null) => void;
};

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used within a RoleProvider");
  return ctx;
}

export function RoleProvider({ children, initialRole }: { children: ReactNode; initialRole?: CurrentRole | null }) {
  // Use initialRole if provided, otherwise default to "user"
  const [currentRole, setCurrentRoleState] = useState<CurrentRole | null>(
    initialRole ?? { id: "user", name: "user" }
  );
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);
  const isInitialized = useRef(false);

  // On mount: if initialRole was provided (e.g. nominee public page), skip session validation
  useEffect(() => {
    if (initialRole !== undefined || isInitialized.current) return; // role is externally controlled, don't override
    isInitialized.current = true;

    async function validateOrResetRole() {
      const pb = getPocketBase();

      // Restore auth from cookie if not already loaded
      if (!pb.authStore.isValid || !pb.authStore.model) {
        try {
          const match = document.cookie.match(/(?:^|;\s*)pb_auth=([^;]*)/)
          if (match) {
            const parsed = JSON.parse(decodeURIComponent(match[1]))
            if (parsed?.token && parsed?.record) {
              pb.authStore.save(parsed.token, parsed.record)
            }
          }
        } catch {}
      }

      const userEmail = pb.authStore.isValid && pb.authStore.model ? (pb.authStore.model as any).email : null;
      setCurrentUserEmail(userEmail);

      if (!userEmail) {
        setCurrentRoleState(null);
        return;
      }

      const storedRole = sessionStorage.getItem("currentRole");
      const storedRoleUser = sessionStorage.getItem("currentRoleUser");
      
      if (storedRole && storedRoleUser === userEmail) {
        try {
          setCurrentRoleState(JSON.parse(storedRole));
        } catch {
          setCurrentRoleState({ id: "user", name: "user" });
          sessionStorage.setItem("currentRole", JSON.stringify({ id: "user", name: "user" }));
          sessionStorage.setItem("currentRoleUser", userEmail);
        }
      } else {
        setCurrentRoleState({ id: "user", name: "user" });
        sessionStorage.setItem("currentRole", JSON.stringify({ id: "user", name: "user" }));
        sessionStorage.setItem("currentRoleUser", userEmail);
      }
    }
    validateOrResetRole();
  }, [initialRole]);

  // Only update sessionStorage when role actually changes
  useEffect(() => {
    if (currentRole && currentUserEmail && isInitialized.current) {
      sessionStorage.setItem("currentRole", JSON.stringify(currentRole));
      sessionStorage.setItem("currentRoleUser", currentUserEmail);
    }
  }, [currentRole, currentUserEmail]);

  const setCurrentRole = useCallback((role: CurrentRole | null) => {
    setCurrentRoleState(role);
    if (role && currentUserEmail) {
      sessionStorage.setItem("currentRole", JSON.stringify(role));
      sessionStorage.setItem("currentRoleUser", currentUserEmail);
    } else {
      sessionStorage.removeItem("currentRole");
      sessionStorage.removeItem("currentRoleUser");
    }
  }, [currentUserEmail]);

  return (
    <RoleContext.Provider value={{ currentRole, setCurrentRole }}>
      {children}
    </RoleContext.Provider>
  );
}
