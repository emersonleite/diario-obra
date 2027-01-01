"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  clearAuthSession,
  getAccessToken,
  getStoredUser,
} from "@/services/auth-storage";
import type { AuthUser } from "@/types/contracts";
import { RoleCode } from "@/types/http-status.enum";

interface UseAuthOptions {
  requireAuth?: boolean;
}

export function useAuth(options: UseAuthOptions = {}) {
  const { requireAuth = false } = options;
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const token = getAccessToken();
    const storedUser = getStoredUser();

    if (!token || !storedUser) {
      setUser(null);
      setIsChecking(false);
      if (requireAuth) {
        router.replace("/login");
      }
      return;
    }

    setUser(storedUser);
    setIsChecking(false);
  }, [requireAuth, router]);

  const logout = useCallback(() => {
    clearAuthSession();
    setUser(null);
    router.replace("/login");
  }, [router]);

  return {
    user,
    isAdmin: user?.role === RoleCode.ADMIN,
    isChecking,
    logout,
  };
}
