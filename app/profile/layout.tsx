"use client"

import type React from "react"

import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ClipboardList,
  FileText,
  LogOut,
  Package,
  ShieldCheck,
  UserIcon,
  LayoutDashboard,
  ShoppingCart,
  Briefcase,
  Handshake,
  Sprout,
  ArrowLeft,
} from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { usePathname } from "next/navigation"
import { signOut } from "@/lib/supabase/auth"
import { useSupabaseAuth } from "@/lib/supabase/auth-context"
import { getUserProfile } from "@/lib/supabase/db"
import type { UserProfile } from "@/lib/types"

const profileLinks = [
  { href: "/profile", label: "Dashboard", icon: UserIcon },
  { href: "/profile/orders", label: "My Orders", icon: Package },
  { href: "/profile/applications", label: "My Applications", icon: FileText },
  { href: "/profile/listings", label: "My Listings", icon: ClipboardList },
  { href: "/kyc", label: "KYC Status", icon: ShieldCheck, isKyc: true },
]

const adminLinks = [
  { href: "/profile/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/profile/admin/orders", label: "Manage Orders", icon: ShoppingCart },
  { href: "/profile/admin/products", label: "Manage Products", icon: Sprout },
  { href: "/profile/admin/jobs", label: "Manage Jobs", icon: Briefcase },
  { href: "/profile/admin/land", label: "Manage Land", icon: Handshake },
]

function ProfileLayoutSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8">
      <Skeleton className="h-10 w-48 mb-8" />
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <aside className="md:col-span-1">
          <Card>
            <CardContent className="p-4 space-y-2">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
              <Separator className="my-2" />
              <Skeleton className="h-10 w-full" />
            </CardContent>
          </Card>
        </aside>
        <main className="md:col-span-3">
          <Card>
            <CardContent className="p-6">
              <Skeleton className="h-96 w-full" />
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  )
}

const BackButton = () => {
  const pathname = usePathname()
  const segments = pathname.split("/")
  // Check if it's a nested page that needs a back button
  if (segments.length > 3 && !(segments.includes("edit") || segments.includes("applicants"))) {
    const backLink = segments.slice(0, -1).join("/")
    return (
      <Button variant="ghost" asChild className="mb-6">
        <Link href={backLink}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Link>
      </Button>
    )
  }

  if (pathname.includes("/edit/") || pathname.includes("/applicants/")) {
    const backLink = "/profile/listings"
    return (
      <Button variant="ghost" asChild className="mb-6">
        <Link href={backLink}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Listings
        </Link>
      </Button>
    )
  }

  return null
}

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, loading } = useSupabaseAuth()
  const router = useRouter()
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [profileLoading, setProfileLoading] = useState(true)

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login")
    }
  }, [user, loading, router])

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user) {
        setProfileLoading(false)
        return
      }
      try {
        const profile = await getUserProfile(user.id)
        setUserProfile(profile)
      } catch (error) {
        console.error('Error fetching profile:', error)
      } finally {
        setProfileLoading(false)
      }
    }

    if (!loading && user) {
      fetchProfile()
    }
  }, [user, loading])

  const handleLogout = async () => {
    await signOut()
    router.push("/")
  }

  if (loading || !user || profileLoading) {
    return <ProfileLayoutSkeleton />
  }

  const isAdmin = userProfile?.isAdmin === true
  const menuLinks = isAdmin ? adminLinks : profileLinks
  const menuLabel = isAdmin ? "Admin Menu" : "User Menu"

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold font-headline mb-8">My Account</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <aside className="md:col-span-1">
          <Card>
            <CardContent className="p-4">
              <nav className="flex flex-col gap-1">
                <p className="px-3 py-2 text-xs font-semibold text-muted-foreground">{menuLabel}</p>
                {menuLinks.map((link) => (
                  <Button key={link.href} variant="ghost" className="justify-start gap-3" asChild>
                    <Link href={link.href}>
                      <link.icon className="h-5 w-5 text-muted-foreground" />
                      <span className="flex-grow text-left">{link.label}</span>
                    </Link>
                  </Button>
                ))}

                <Separator className="my-2" />
                <Button
                  variant="ghost"
                  className="justify-start gap-3 text-destructive hover:text-destructive"
                  onClick={handleLogout}
                >
                  <LogOut className="h-5 w-5" />
                  Logout
                </Button>
              </nav>
            </CardContent>
          </Card>
        </aside>
        <main className="md:col-span-3">
          <BackButton />
          <Card>{children}</Card>
        </main>
      </div>
    </div>
  )
}
