'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { useUser } from '@/lib/supabase/use-user';
import { getSupabaseClient } from '@/lib/supabase/client';
import { notFound, useParams, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import type { Job } from '@/lib/types';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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

const jobSchema = z.object({
  title: z.string().min(3, "Job title is required."),
  type: z.enum(["Full-time", "Part-time", "Contract"]),
  crop: z.string().optional(),
  duration: z.string().min(2, "Please specify the work duration."),
  location: z.string().min(2, "Location is required."),
  salary: z.string().min(3, "Salary information is required."),
  workersNeeded: z.coerce.number().int().positive("Please enter a valid number of workers."),
  description: z.string().min(10, "Description must be at least 10 characters."),
  email: z.string().email("A valid email is required for enquiries.").optional(),
});

function EditPageSkeleton() {
    return (
        <Card className="max-w-4xl mx-auto">
            <CardHeader>
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-4 w-48 mt-2" />
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                </div>
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-12 w-40" />
            </CardContent>
        </Card>
    )
}

export default function EditJobPage() {
  const params = useParams();
  const { id } = params;
  const router = useRouter();
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const [job, setJob] = useState<Job | null>(null);
  const [isJobLoading, setIsJobLoading] = useState(true);

  useEffect(() => {
    if (!id || typeof id !== 'string') return;
    
    const fetchJob = async () => {
      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from('jobs')
          .select('*')
          .eq('id', id)
          .single();
        if (error) throw error;
        setJob(data);
      } catch (error) {
        console.error('Error fetching job:', error);
      } finally {
        setIsJobLoading(false);
      }
    };
    
    fetchJob();
  }, [id]);

  const form = useForm<z.infer<typeof jobSchema>>({
    resolver: zodResolver(jobSchema),
  });

  useEffect(() => {
    if (job) {
      if (user && job.employerId !== user.uid) {
        toast({
            variant: "destructive",
            title: "Unauthorized",
            description: "You are not authorized to edit this job listing."
        });
        router.push('/profile/listings');
      }
      form.reset(job);
    }
  }, [job, user, router, toast, form]);

  async function onSubmit(values: z.infer<typeof jobSchema>) {
    if (!job) return;
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase
        .from('jobs')
        .update(values)
        .eq('id', job.id);
      if (error) throw error;
      
      toast({
        title: 'Job Listing Updated',
        description: 'Your job listing has been successfully updated.',
      });
      router.push('/profile/listings');
    } catch (error) {
      console.error('Error updating job:', error);
      toast({
        title: 'Error',
        description: 'Failed to update job listing',
        variant: 'destructive',
      });
    }
  }

  const isLoading = isUserLoading || isJobLoading;

  if (isLoading) {
    return (
         <div className="container mx-auto px-4 py-8">
            <EditPageSkeleton />
        </div>
    )
  }

  if (!job) {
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
              Edit Job Listing
            </CardTitle>
            <CardDescription>
              Update the details for your job posting: {job.title}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField control={form.control} name="title" render={({ field }) => (
                    <FormItem><FormLabel>Job Title</FormLabel><FormControl><Input placeholder="e.g., Farm Manager" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="type" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Job Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select job type" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="Full-time">Full-time</SelectItem>
                          <SelectItem value="Part-time">Part-time</SelectItem>
                          <SelectItem value="Contract">Contract</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )} />
                </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField control={form.control} name="crop" render={({ field }) => (
                        <FormItem><FormLabel>Crop (Optional)</FormLabel><FormControl><Input placeholder="e.g., Sugarcane, Cotton" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="duration" render={({ field }) => (
                        <FormItem><FormLabel>Work Duration / Date</FormLabel><FormControl><Input placeholder="e.g., 2 days, March 15th" {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FormField control={form.control} name="location" render={({ field }) => (
                        <FormItem className="md:col-span-2"><FormLabel>Location</FormLabel><FormControl><Input placeholder="e.g., Nashik, Maharashtra" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                     <FormField control={form.control} name="workersNeeded" render={({ field }) => (
                        <FormItem><FormLabel>Workers Needed</FormLabel><FormControl><Input type="number" placeholder="e.g., 10" {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                </div>
                 <FormField control={form.control} name="salary" render={({ field }) => (
                    <FormItem><FormLabel>Salary</FormLabel><FormControl><Input placeholder="e.g., ₹15,000/month or ₹500/day" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem><FormLabel>Job Description</FormLabel><FormControl><Textarea placeholder="Describe the responsibilities and requirements." {...field} value={field.value ?? ''} /></FormControl><FormMessage /></FormItem>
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
