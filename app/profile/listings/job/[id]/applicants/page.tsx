'use client';

import { useUser } from '@/lib/supabase/use-user';
import type { Job, JobApplication, UserProfile } from '@/lib/types';
import { getSupabaseClient } from '@/lib/supabase/client';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { useEffect, useState } from 'react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Users } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type EnrichedApplication = JobApplication & {
  applicantDetails?: UserProfile;
};

const getStatusVariant = (status: JobApplication['status']) => {
  switch (status) {
    case 'accepted':
      return 'default';
    case 'reviewed':
      return 'secondary';
    case 'pending':
      return 'outline';
    case 'rejected':
      return 'destructive';
    default:
      return 'default';
  }
};

function ApplicantsPageSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8">
      <Skeleton className="h-9 w-48 mb-6" />
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-48 mt-2" />
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Applicant</TableHead>
                <TableHead>Date Applied</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[...Array(3)].map((_, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <div className="flex items-center gap-4">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="space-y-1">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-4 w-40" />
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-8 w-28" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

export default function JobApplicantsPage() {
  const params = useParams();
  const { id: jobId } = params;
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();

  const [applications, setApplications] = useState<EnrichedApplication[]>([]);
  const [job, setJob] = useState<Job | null>(null);
  const [isJobLoading, setIsJobLoading] = useState(true);
  const [areAppsLoading, setAreAppsLoading] = useState(true);
  const [isEnriching, setIsEnriching] = useState(true);

  useEffect(() => {
    if (!jobId || typeof jobId !== 'string') return;
    
    const fetchJob = async () => {
      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from('jobs')
          .select('*')
          .eq('id', jobId)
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
  }, [jobId]);

  useEffect(() => {
    if (!jobId || typeof jobId !== 'string') return;
    
    const fetchApplications = async () => {
      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from('job_applications')
          .select('*')
          .eq('job_id', jobId);
        if (error) throw error;
        
        // Enrich applications with applicant details
        const enriched = await Promise.all(
          (data || []).map(async (app) => {
            try {
              const { data: userData, error: userError } = await supabase
                .from('users')
                .select('*')
                .eq('id', app.applicant_id)
                .single();
              if (userError) throw userError;
              return { ...app, applicantDetails: userData as UserProfile };
            } catch (error) {
              console.error('Error fetching applicant details:', error);
              return app;
            }
          })
        );
        setApplications(enriched);
      } catch (error) {
        console.error('Error fetching applications:', error);
      } finally {
        setAreAppsLoading(false);
        setIsEnriching(false);
      }
    };
    
    fetchApplications();
  }, [jobId]);

  const handleStatusChange = async (applicationId: string, newStatus: JobApplication['status']) => {
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase
        .from('job_applications')
        .update({ status: newStatus })
        .eq('id', applicationId);
      if (error) throw error;
      
      // Update local state
      setApplications((prev) =>
        prev.map((app) =>
          app.id === applicationId ? { ...app, status: newStatus } : app
        )
      );
      
      toast({
        title: "Status Updated",
        description: `The application status has been changed to ${newStatus}.`
      });
    } catch (error) {
      console.error('Error updating application status:', error);
      toast({
        title: "Error",
        description: "Failed to update application status",
        variant: "destructive"
      });
    }
  };

  const isLoading = isUserLoading || isJobLoading || areAppsLoading || isEnriching;

  if (isLoading) {
    return <ApplicantsPageSkeleton />;
  }

  if (!job) {
    notFound();
  }

  if (user && job.employerId !== user.uid) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-4xl font-bold font-headline">Access Denied</h1>
        <p className="text-muted-foreground mt-4">
          You are not authorized to view applicants for this job.
        </p>
        <Button asChild className="mt-8">
          <Link href="/profile/listings">Go Back</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
        <CardHeader>
          <CardTitle className="text-2xl font-headline">Applicants for: {job.title}</CardTitle>
          <CardDescription>
            Review and manage applications for your job posting.
          </CardDescription>
        </CardHeader>
        <CardContent>
            {applications.length === 0 ? (
                <div className="text-center py-16 rounded-lg border-2 border-dashed">
                    <Users className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-4 text-lg font-medium">No Applicants Yet</h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Your job is live. Check back later to see new applications.
                    </p>
                </div>
            ) : (
                <Table>
                    <TableHeader>
                    <TableRow>
                        <TableHead>Applicant</TableHead>
                        <TableHead>Date Applied</TableHead>
                        <TableHead className="text-right">Status</TableHead>
                    </TableRow>
                    </TableHeader>
                    <TableBody>
                    {applications.map((app) => (
                        <TableRow key={app.id}>
                        <TableCell>
                            <div className="flex items-center gap-4">
                            <Avatar>
                                <AvatarImage src={undefined} />
                                <AvatarFallback>
                                    {app.applicantDetails?.fullName.charAt(0).toUpperCase() || '?'}
                                </AvatarFallback>
                            </Avatar>
                            <div>
                                <p className="font-medium">{app.applicantDetails?.fullName}</p>
                                <p className="text-sm text-muted-foreground">{app.applicantDetails?.email}</p>
                            </div>
                            </div>
                        </TableCell>
                        <TableCell>{new Date(app.applicationDate).toLocaleDateString()}</TableCell>
                        <TableCell className="text-right">
                           <Select onValueChange={(value: JobApplication['status']) => handleStatusChange(app.id, value)} defaultValue={app.status}>
                                <SelectTrigger className="w-[140px] capitalize">
                                  <SelectValue>
                                      <Badge variant={getStatusVariant(app.status)} className="capitalize">{app.status}</Badge>
                                  </SelectValue>
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="reviewed">Reviewed</SelectItem>
                                    <SelectItem value="accepted">Accepted</SelectItem>
                                    <SelectItem value="rejected">Rejected</SelectItem>
                                </SelectContent>
                            </Select>
                        </TableCell>
                        </TableRow>
                    ))}
                    </TableBody>
                </Table>
            )}
        </CardContent>
    </div>
  );
}
