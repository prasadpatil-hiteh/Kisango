'use client';

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useUser } from "@/lib/supabase/use-user";
import { insertRow } from "@/lib/supabase/db";
import { v4 as uuidv4 } from 'uuid';
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft } from "lucide-react";

const landSchema = z.object({
  title: z.string().min(5, "A descriptive title is required."),
  location: z.string().min(2, "Location is required."),
  area: z.string().min(1, "Area is required (e.g., 5 Acres)."),
  price: z.string().min(3, "Expected lease price is required."),
  description: z.string().optional(),
});

const AuthGuard = ({ children }: { children: React.ReactNode }) => {
    const { user, isUserLoading } = useUser();

    if (isUserLoading) {
        return (
             <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-1/2" />
                    <Skeleton className="h-4 w-3/4 mt-2" />
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-1/3" />
                </CardContent>
            </Card>
        );
    }

    if (!user) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Please Log In</CardTitle>
                    <CardDescription>You need to be logged in to submit a land lease application.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button asChild>
                        <Link href="/login">Log In</Link>
                    </Button>
                </CardContent>
            </Card>
        );
    }

    return <>{children}</>;
}

function ApplicationForm() {
    const { toast } = useToast();
    const { user } = useUser();
    const router = useRouter();

    const form = useForm<z.infer<typeof landSchema>>({
      resolver: zodResolver(landSchema),
      defaultValues: { title: "", location: "", area: "", price: "", description: "" },
    });
  
    async function onSubmit(values: z.infer<typeof landSchema>) {
      if (!user) {
          toast({
              variant: "destructive",
              title: "Authentication Error",
              description: "You must be logged in to submit an application.",
          });
          return;
      }

      try {
        const randomImageId = `land-${Math.ceil(Math.random() * 3)}`;
        const newLandLease = {
            ...values,
            id: uuidv4(),
            landownerId: user.id,
            email: user.email,
            imageUrl: `/placeholder-images/${randomImageId}.jpg`,
        };

        await insertRow('landLeases', newLandLease);
        
        toast({ 
          title: "Application Submitted!", 
          description: "Our team will review your details and contact you shortly. Please visit your nearest Kisango Seva Kendra for further verification.",
          duration: 8000,
        });
        router.push('/profile/listings');
      } catch (err) {
        console.error("Application submission failed", err);
        toast({
          variant: "destructive",
          title: "Submission Failed",
          description: "Could not submit your application. Please try again.",
        });
      }
    }
  
    return (
        <Card>
            <CardHeader>
                <CardTitle className="font-headline text-2xl">Land Lease Application</CardTitle>
                <CardDescription>Provide details about the land you wish to lease to Kisango.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField control={form.control} name="title" render={({ field }) => (
                        <FormItem><FormLabel>Listing Title</FormLabel><FormControl><Input placeholder="e.g., 5 Acre Fertile Land with Well" {...field} /></FormControl><FormDescription>A short, descriptive title for your land.</FormDescription><FormMessage /></FormItem>
                        )} />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <FormField control={form.control} name="location" render={({ field }) => (
                        <FormItem><FormLabel>Location</FormLabel><FormControl><Input placeholder="e.g., Baramati, Maharashtra" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name="area" render={({ field }) => (
                        <FormItem><FormLabel>Total Area</FormLabel><FormControl><Input placeholder="e.g., 5 Acres" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={form.control} name="price" render={({ field }) => (
                        <FormItem><FormLabel>Expected Price</FormLabel><FormControl><Input placeholder="e.g., ₹50,000/year" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                    </div>
                    <FormField control={form.control} name="description" render={({ field }) => (
                        <FormItem><FormLabel>Land Description (Optional)</FormLabel><FormControl><Textarea rows={4} placeholder="Describe the land, soil type, water availability, road access, etc." {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <Button type="submit">Submit Application</Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}

export default function ApplyLandLeasePage() {
    return (
        <div className="container mx-auto px-4 py-8">
            <div className="max-w-4xl mx-auto">
                <Button variant="ghost" asChild className="mb-4">
                    <Link href="/land">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Land Leasing Info
                    </Link>
                </Button>
                 <AuthGuard>
                    <ApplicationForm />
                 </AuthGuard>
            </div>
        </div>
    );
}
