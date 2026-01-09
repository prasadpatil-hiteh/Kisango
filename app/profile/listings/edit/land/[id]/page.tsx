'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useUser } from '@/lib/supabase/use-user';
import { getSupabaseClient } from '@/lib/supabase/client';
import { notFound, useParams, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import type { Land } from '@/lib/types';
import { useEffect, useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { ArrowLeft, Save } from 'lucide-react';

const landSchema = z.object({
  title: z.string().min(5, 'A descriptive title is required.'),
  location: z.string().min(2, 'Location is required.'),
  area: z.string().min(1, 'Area is required (e.g., 5 Acres).'),
  price: z.string().min(3, 'Lease price is required.'),
  description: z.string().optional(),
  email: z.string().email().optional(),
});


function EditPageSkeleton() {
    return (
        <Card className="max-w-4xl mx-auto">
            <CardHeader>
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-4 w-48 mt-2" />
            </CardHeader>
            <CardContent className="space-y-6">
                <Skeleton className="h-10 w-full" />
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                </div>
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-12 w-40" />
            </CardContent>
        </Card>
    )
}

export default function EditLandPage() {
  const params = useParams();
  const { id } = params;
  const router = useRouter();
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const [land, setLand] = useState<Land | null>(null);
  const [isLandLoading, setIsLandLoading] = useState(true);

  useEffect(() => {
    if (!id || typeof id !== 'string') return;
    
    const fetchLand = async () => {
      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from('land_leases')
          .select('*')
          .eq('id', id)
          .single();
        if (error) throw error;
        setLand(data);
      } catch (error) {
        console.error('Error fetching land:', error);
      } finally {
        setIsLandLoading(false);
      }
    };
    
    fetchLand();
  }, [id]);

  const form = useForm<z.infer<typeof landSchema>>({
    resolver: zodResolver(landSchema),
  });

  useEffect(() => {
    if (land) {
      // Check if the user is the owner of the land
      if (user && land.landownerId !== user.uid) {
        toast({
            variant: "destructive",
            title: "Unauthorized",
            description: "You are not authorized to edit this listing."
        });
        router.push('/profile/listings');
      }
      form.reset(land);
    }
  }, [land, user, router, toast, form]);

  async function onSubmit(values: z.infer<typeof landSchema>) {
    if (!land) return;
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase
        .from('land_leases')
        .update(values)
        .eq('id', land.id);
      if (error) throw error;
      
      toast({
        title: 'Land Listing Updated',
        description: 'Your land lease listing has been successfully updated.',
      });
      router.push('/profile/listings');
    } catch (error) {
      console.error('Error updating land:', error);
      toast({
        title: 'Error',
        description: 'Failed to update land listing',
        variant: 'destructive',
      });
    }
  }

  const isLoading = isUserLoading || isLandLoading;

  if (isLoading) {
    return (
         <div className="container mx-auto px-4 py-8">
            <EditPageSkeleton />
        </div>
    )
  }

  if (!land) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <Button variant="ghost" asChild className="mb-4">
            <Link href="/profile/listings">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Listings
            </Link>
        </Button>
        <Card>
          <CardHeader>
            <CardTitle className="font-headline text-2xl">
              Edit Land Lease Listing
            </CardTitle>
            <CardDescription>
              Update the details for your land listing: {land.title}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField control={form.control} name="title" render={({ field }) => (
                    <FormItem><FormLabel>Listing Title</FormLabel><FormControl><Input placeholder="e.g., 5 Acre Fertile Land with Well" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FormField control={form.control} name="location" render={({ field }) => (
                    <FormItem><FormLabel>Location</FormLabel><FormControl><Input placeholder="e.g., Baramati, Maharashtra" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="area" render={({ field }) => (
                    <FormItem><FormLabel>Total Area</FormLabel><FormControl><Input placeholder="e.g., 5 Acres" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="price" render={({ field }) => (
                    <FormItem><FormLabel>Lease Price</FormLabel><FormControl><Input placeholder="e.g., ₹50,000/year" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
                <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Description (Optional)</FormLabel>
                        <FormControl>
                        <Textarea
                            placeholder="Describe the land, soil type, water availability, etc."
                            {...field}
                             value={field.value ?? ''}
                        />
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )} />
                <Button type="submit">
                    <Save className="mr-2 h-4 w-4" />
                    Save Changes
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
