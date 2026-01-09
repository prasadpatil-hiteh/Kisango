'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, Check, Mail, MapPin, Calendar, Wheat, Users } from "lucide-react";
import { useUser } from "@/lib/supabase/use-user";
import { insertRow } from "@/lib/supabase/db";
import type { Job, JobApplication } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { v4 as uuidv4 } from 'uuid';
import Link from "next/link";
import { jobs as allJobs } from "@/lib/data"; // Direct import of job data
import { useMemo, useEffect, useState } from "react";

const JobCard = ({ job, hasApplied }: { job: Job, hasApplied: boolean }) => {
  const { toast } = useToast();
  const { user } = useUser();

  const handleApply = async () => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Please log in",
        description: "You need to be logged in to apply for jobs.",
      });
      return;
    }

    if (hasApplied) {
      toast({
        title: "Already Applied",
        description: "You have already applied for this job.",
      });
      return;
    }

    try {
      const newApplication = {
        id: uuidv4(),
        jobId: job.id,
        applicantId: user.id,
        applicationDate: new Date().toISOString(),
        status: 'pending',
      };

      await insertRow('jobApplications', newApplication);

      toast({
        title: "Applied Successfully!",
        description: `Your application for ${job.title} has been submitted.`,
      });
    } catch (err) {
      console.error("Application failed", err);
      toast({
        variant: "destructive",
        title: "Application Failed",
        description: "Could not submit your application. Please try again.",
      });
    }
  };

  return (
    <Card className="flex flex-col h-full hover:shadow-lg transition-shadow duration-300">
      <CardHeader>
        <CardTitle className="font-headline">
          <Link href={`/jobs/${job.id}`} className="hover:underline">
            {job.title}
          </Link>
        </CardTitle>
        <div className="flex items-center text-muted-foreground text-sm">
          <MapPin className="h-4 w-4 mr-2" />
          <span>{job.location}</span>
        </div>
      </CardHeader>
      <CardContent className="flex-grow space-y-3">
        <div className="flex items-center text-primary font-bold text-lg bg-primary/10 rounded-md p-2">
          <span>{job.salary}</span>
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm text-foreground/80 pt-2">
            {job.crop && (
                <div className="flex items-center">
                    <Wheat className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span>{job.crop}</span>
                </div>
            )}
            {job.duration && (
                <div className="flex items-center">
                    <Calendar className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span>{job.duration}</span>
                </div>
            )}
             <div className="flex items-center">
                <Users className="h-4 w-4 mr-2 text-muted-foreground" />
                <span>{job.workersNeeded} Needed</span>
            </div>
             <div className="flex items-center">
                <Briefcase className="h-4 w-4 mr-2 text-muted-foreground" />
                <span>{job.type}</span>
            </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button className="w-full" asChild>
           <Link href={`/jobs/${job.id}`}>View & Apply</Link>
        </Button>
      </CardFooter>
    </Card>
  );
};

const JobCardSkeleton = () => {
    return (
        <Card className="flex flex-col h-full">
            <CardHeader>
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-1/4 mt-1" />
            </CardHeader>
            <CardContent className="flex-grow space-y-4">
                 <Skeleton className="h-8 w-1/2" />
                 <div className="grid grid-cols-2 gap-2 pt-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                 </div>
            </CardContent>
            <CardFooter>
                <Skeleton className="h-10 w-full" />
            </CardFooter>
        </Card>
    )
}

export default function JobsPage() {
  const { user } = useUser();
  const jobs = allJobs; // Use local data
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setApplications([]);
      setIsLoading(false);
      return;
    }

    let cancelled = false;
    setIsLoading(true);

    // For now, since we're using local job data, we can mock this
    // In production, you'd fetch applications from Supabase
    if (!cancelled) {
      setApplications([]);
      setIsLoading(false);
    }

    return () => { cancelled = true; };
  }, [user]);

  const appliedJobIds = useMemo(() => {
    if (!applications) return new Set();
    return new Set(applications.map(app => app.jobId));
  }, [applications]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold font-headline">Find Agricultural Jobs</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
          Explore opportunities in the farming sector. Connect with employers looking for your skills.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {isLoading && (
            <>
                <JobCardSkeleton />
                <JobCardSkeleton />
                <JobCardSkeleton />
            </>
        )}
        {jobs?.map((job) => (
          <JobCard key={job.id} job={job} hasApplied={appliedJobIds.has(job.id)} />
        ))}
         {jobs && jobs.length === 0 && !isLoading && (
            <div className="text-center py-16 col-span-full">
                <Briefcase className="mx-auto h-16 w-16 text-muted-foreground" />
                <h2 className="mt-6 text-2xl font-semibold">No Jobs Posted Yet</h2>
                <p className="mt-2 text-muted-foreground">Check back later or be the first to post a job!</p>
                 <Button asChild className="mt-6">
                    <Link href="/sell">Post a Job</Link>
                </Button>
            </div>
        )}
      </div>
    </div>
  );
}
