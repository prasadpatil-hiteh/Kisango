"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import * as z from "zod"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useEffect, useState } from "react"
import { Info, Loader2 } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { signIn, signUp } from "@/lib/supabase/auth"
import { useSupabaseAuth } from "@/lib/supabase/auth-context"

const formSchema = z.object({
  email: z.string().email("A valid email is required."),
  password: z.string().min(6, "Password must be at least 6 characters."),
})

export default function LoginPage() {
  const { toast } = useToast()
  const router = useRouter()
  const { user, isUserLoading } = useSupabaseAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [isLoginView, setIsLoginView] = useState(true)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: "", password: "" },
  })

  useEffect(() => {
    if (!isUserLoading && user) {
      router.push("/profile")
    }
  }, [user, isUserLoading, router])

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true)
    try {
      if (isLoginView) {
        // Handle Login
        const { data, error } = await signIn(values.email, values.password)
        if (error) {
          throw error
        }
        toast({
          title: "Login Successful",
          description: "You've been successfully logged in.",
        })
        router.push("/profile")
      } else {
        // Handle Sign Up
        const { data, error } = await signUp(values.email, values.password)
        if (error) {
          throw error
        }
        toast({
          title: "Welcome to Kisango!",
          description: "Your account has been created. Please check your email to verify your account.",
        })
        setIsLoginView(true)
      }
    } catch (error: any) {
      console.error("Authentication Error:", error)
      let description = "An unknown error occurred. Please try again."

      if (error?.message?.includes("Invalid login credentials")) {
        description = "Invalid email or password."
      } else if (error?.message?.includes("Email already exists")) {
        description = "This email is already in use. Please switch to the Login view."
        setIsLoginView(true)
      } else if (error?.message) {
        description = error.message
      }

      toast({
        variant: "destructive",
        title: isLoginView ? "Login Failed" : "Sign Up Failed",
        description: description,
      })
    } finally {
      setIsLoading(false)
    }
  }

  if (isUserLoading || user) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-4xl font-bold font-headline">Loading...</h1>
        <p className="text-muted-foreground mt-4">Checking your authentication status.</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12 flex items-center justify-center">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-2xl">
            {isLoginView ? "Login to Your Account" : "Create an Account"}
          </CardTitle>
          <CardDescription>
            {isLoginView
              ? "Enter your email and password to access your account."
              : "Get started by creating a new account."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!isLoginView && (
            <Alert className="mb-6">
              <Info className="h-4 w-4" />
              <AlertTitle>Email Verification</AlertTitle>
              <AlertDescription>A verification email will be sent to confirm your account.</AlertDescription>
            </Alert>
          )}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="you@example.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="••••••••" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading
                  ? isLoginView
                    ? "Logging in..."
                    : "Creating Account..."
                  : isLoginView
                    ? "Login"
                    : "Create Account"}
              </Button>
            </form>
          </Form>
        </CardContent>
        <CardFooter className="flex justify-center">
          <Button variant="link" onClick={() => setIsLoginView(!isLoginView)}>
            {isLoginView ? "Don't have an account? Sign Up" : "Already have an account? Login"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  )
}
