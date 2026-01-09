// Client-only auth helpers. Server-only helpers are in `auth-server.ts`.
export { signUp, signIn, signOut, getCurrentUserClient } from "./auth-client"

/*
If you need server-side helpers (like `getCurrentUser`), import from:
  import { getCurrentUser } from "./auth-server"
This file intentionally does NOT re-export server-side helpers to avoid
including server-only modules in client bundles.
*/
export async function getCurrentUserClient() {
  const supabase = getSupabaseClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  return user
}
