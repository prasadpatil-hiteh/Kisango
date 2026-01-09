"use client"

import type React from "react"

import Link from "next/link"
import {
  Briefcase,
  Handshake,
  Menu,
  Search,
  ShoppingCart,
  Sprout,
  User,
  Wallet,
  LogOut,
  LogIn,
  Home,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from "@/components/ui/sheet"
import LanguageSwitcher from "./language-switcher"
import Logo from "./logo"
import { useAuth, useUser } from "@/lib/supabase"
import { useRouter } from "next/navigation"
import { useCart } from "@/hooks/use-cart"
import { Badge } from "@/components/ui/badge"
import { useState } from "react"

const navLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/market", label: "Market", icon: Sprout },
  { href: "/jobs", label: "Jobs", icon: Briefcase },
  { href: "/land", label: "Lease to Us", icon: Handshake },
]

const Header = () => {
  const { user, isUserLoading } = useUser()
  const { cart } = useCart()
  const auth = useAuth()
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")

  const handleLogout = async () => {
    try {
      await auth.signOut()
      router.push("/")
    } catch (error) {
      console.error("Logout error:", error)
    }
  }

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/market?search=${encodeURIComponent(searchQuery.trim())}`)
    } else {
      router.push("/market")
    }
  }

  const cartItemCount = cart?.length || 0

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <Logo />

        <nav className="hidden md:flex items-center space-x-6 ml-10">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-1 items-center justify-end space-x-2 md:space-x-4">
          <div className="w-full flex-1 md:w-auto md:flex-none">
            <form onSubmit={handleSearch}>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search products..."
                  className="w-full bg-secondary pl-9 md:w-64 lg:w-80"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </form>
          </div>

          <div className="hidden md:flex items-center space-x-2">
            <LanguageSwitcher />
            {isUserLoading ? null : user ? (
              <>
                <Button variant="ghost" size="icon" asChild>
                  <Link href="/wallet">
                    <Wallet className="h-5 w-5" />
                    <span className="sr-only">Wallet</span>
                  </Link>
                </Button>

                <Button variant="ghost" size="icon" asChild>
                  <Link href="/cart">
                    <ShoppingCart className="h-5 w-5" />
                    {cartItemCount > 0 && <Badge className="ml-1">{cartItemCount}</Badge>}
                    <span className="sr-only">Cart</span>
                  </Link>
                </Button>

                <Button variant="ghost" size="icon" asChild>
                  <Link href="/profile">
                    <User className="h-5 w-5" />
                    <span className="sr-only">Profile</span>
                  </Link>
                </Button>

                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="icon" asChild>
                  <Link href="/cart">
                    <ShoppingCart className="h-5 w-5" />
                    {cartItemCount > 0 && <Badge className="ml-1">{cartItemCount}</Badge>}
                    <span className="sr-only">Cart</span>
                  </Link>
                </Button>

                <Button variant="ghost" size="sm" asChild>
                  <Link href="/login">
                    <LogIn className="h-4 w-4 mr-2" />
                    Login
                  </Link>
                </Button>

                <Button size="sm" asChild>
                  <Link href="/signup">Sign up</Link>
                </Button>
              </>
            )}
          </div>

          <Sheet>
            <SheetTrigger asChild className="md:hidden">
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Navigation</SheetTitle>
                <SheetDescription>Access menu items here</SheetDescription>
              </SheetHeader>
              <nav className="flex flex-col space-y-4 mt-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="border-t pt-4 space-y-2">
                  {!user && (
                    <>
                      <Button variant="outline" className="w-full bg-transparent" asChild>
                        <Link href="/login">Login</Link>
                      </Button>
                      <Button className="w-full" asChild>
                        <Link href="/signup">Sign up</Link>
                      </Button>
                    </>
                  )}
                  {user && (
                    <>
                      <Button variant="ghost" className="w-full justify-start" asChild>
                        <Link href="/profile">Profile</Link>
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" onClick={handleLogout}>
                        Logout
                      </Button>
                    </>
                  )}
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}

export default Header
