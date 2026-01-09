"use client"

import { useContext } from "react"
import { SupabaseAuthContext } from "./auth-context"

export const useUser = () => {
  const context = useContext(SupabaseAuthContext)
  if (!context) {
    throw new Error("useUser must be used within SupabaseAuthProvider")
  }
  return {
    user: context.user,
    isUserLoading: context.isUserLoading,
    userError: context.userError,
  }
}
