"use client";

import { createContext, useContext, useState } from "react";
import type { AuthUser } from "@dtos/auth-dtos";

type AuthProviderProps = {
  children: React.ReactNode;
};

type AuthProviderState = {
  authUser: AuthUser | null;
  setAuthUser: (authUser: AuthUser | null) => void;
};

const AuthProviderContext = createContext<AuthProviderState | undefined>(
  undefined,
);

export function AuthProvider({ children }: AuthProviderProps) {
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);

  const value = {
    authUser,
    setAuthUser,
  };

  return (
    <AuthProviderContext.Provider value={value}>
      {children}
    </AuthProviderContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthProviderContext);

  if (context === undefined)
    throw new Error("useAuth must be used within an AuthProvider");

  return context;
};
