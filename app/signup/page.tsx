"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSupabaseAuth } from "@/lib/supabase/auth-context"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function SignupPage() {
  const router = useRouter()
  const { user, loading } = useSupabaseAuth()

  useEffect(() => {
    if (!loading && user) {
      router.replace("/profile")
    } else if (!loading && !user) {
      router.replace("/login")
    }
  }, [user, loading, router])

  return (
    <div className="container mx-auto px-4 py-12 flex items-center justify-center">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-2xl">Redirecting...</CardTitle>
          <CardDescription>You are being redirected to the login page.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-center text-muted-foreground">Please wait...</p>
        </CardContent>
      </Card>
    </div>
  )
}
