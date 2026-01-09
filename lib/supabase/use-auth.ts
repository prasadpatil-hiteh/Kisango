"use client"

import { useContext } from "react"
import { SupabaseAuthContext } from "./auth-context"

export const useAuth = () => {
  const context = useContext(SupabaseAuthContext)
  if (!context) {
    throw new Error("useAuth must be used within SupabaseAuthProvider")
  }

  // Return Supabase auth object
  return {
    signOut: () => context.supabase.auth.signOut(),
    signIn: (email: string, password: string) => context.supabase.auth.signInWithPassword({ email, password }),
    signUp: (email: string, password: string) => context.supabase.auth.signUp({ email, password }),
  }
}
