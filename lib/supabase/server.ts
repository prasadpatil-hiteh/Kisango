import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

let supabaseServerClient: ReturnType<typeof createServerClient> | null = null

export async function getSupabaseServerClient() {
  if (supabaseServerClient) {
    return supabaseServerClient
  }

  const cookieStore = await cookies()

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) {
    throw new Error(
      `Missing Supabase environment variables. Please ensure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set in your environment.`,
    )
  }

  supabaseServerClient = createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
        } catch {
          // Silently ignore cookie errors
        }
      },
    },
  })

  return supabaseServerClient
}
