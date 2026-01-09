"use client"

import type React from "react"
import { createContext, useContext, useEffect, useState } from "react"
import type { User, SupabaseClient } from "@supabase/supabase-js"
import { getSupabaseClient } from "./client"

export interface SupabaseAuthContextType {
  user: User | null
  isUserLoading: boolean
  userError: Error | null
  supabase: SupabaseClient
}

export const SupabaseAuthContext = createContext<SupabaseAuthContextType | undefined>(undefined)

export function SupabaseAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isUserLoading, setIsUserLoading] = useState(true)
  const [userError, setUserError] = useState<Error | null>(null)
  const supabase = getSupabaseClient()

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session }, error: sessionError }) => {
      if (sessionError) {
        setUserError(sessionError)
      }
      setUser(session?.user ?? null)
      setIsUserLoading(false)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_, session) => {
      setUser(session?.user ?? null)
      setIsUserLoading(false)
    })

    return () => {
      subscription?.unsubscribe()
    }
  }, [supabase])

  return (
    <SupabaseAuthContext.Provider value={{ user, isUserLoading, userError, supabase }}>
      {children}
    </SupabaseAuthContext.Provider>
  )
}

export function useSupabaseAuth() {
  const context = useContext(SupabaseAuthContext)
  if (context === undefined) {
    throw new Error("useSupabaseAuth must be used within SupabaseAuthProvider")
  }
  return context
}

export type AuthContextType = SupabaseAuthContextType
