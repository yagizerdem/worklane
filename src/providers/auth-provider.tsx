"use client";

import { createContext, useContext, useState } from "react";
import type { AuthUser } from "@dtos/auth-dtos";

type AuthProviderProps = {
  children: React.ReactNode;
  initialUser?: AuthUser | null;
};

type AuthProviderState = {
  authUser: AuthUser | null;
  isAuthenticated: boolean;
  setAuthUser: (authUser: AuthUser | null) => void;
};

const AuthProviderContext = createContext<AuthProviderState | undefined>(
  undefined,
);

export function AuthProvider({
  children,
  initialUser = null,
}: AuthProviderProps) {
  const [authUser, setAuthUser] = useState<AuthUser | null>(initialUser);

  const value = {
    authUser,
    isAuthenticated: authUser !== null,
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
