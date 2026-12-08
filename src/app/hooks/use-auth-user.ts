"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import type { IApiResponse } from "@auxiliary/api-response";
import type { AuthUser } from "@dtos/auth-dtos";
import { api } from "@lib/axios-wrapper";
import { useAuth } from "@providers/auth-provider";

export const authUserQueryKey = ["auth", "me"] as const;

export function useAuthUser() {
  const { authUser, setAuthUser } = useAuth();

  const meQuery = useQuery({
    queryKey: authUserQueryKey,
    queryFn: () => api.get<IApiResponse<AuthUser>>("/auth/me"),
    enabled: authUser === null,
    retry: false,
  });

  useEffect(() => {
    if (meQuery.data) setAuthUser(meQuery.data.data);
  }, [meQuery.data, setAuthUser]);

  return {
    authUser: authUser ?? meQuery.data?.data ?? null,
    isLoading: authUser === null && meQuery.isPending,
  };
}
