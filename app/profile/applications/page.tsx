'use client';

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useUser } from "@/lib/supabase/use-user";
import { getSupabaseClient } from "@/lib/supabase/client";
import type { Job, JobApplication } from "@/lib/types";
import { FileText } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

type EnrichedApplication = JobApplication & {
    jobDetails?: Job;
};

const getStatusVariant = (status: JobApplication['status']) => {
  switch (status) {
    case 'accepted': return 'default';
    case 'reviewed': return 'secondary';
    case 'pending': return 'outline';
    case 'rejected': return 'destructive';
    default: return 'default';
  }
}

function ApplicationsPageSkeleton() {
    return (
        <div>
            <CardHeader>
                <CardTitle className="text-2xl font-headline">My Applications</CardTitle>
                <CardDescription>Track the status of your job applications.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Job Title</TableHead>
                            <TableHead>Location</TableHead>
                            <TableHead>Date Applied</TableHead>
                            <TableHead className="text-right">Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[...Array(3)].map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </div>
    )
}

export default function ApplicationsPage() {
    const { user, isUserLoading } = useUser();
    const [applications, setApplications] = useState<EnrichedApplication[]>([]);
    const [isAppsLoading, setIsAppsLoading] = useState(true);

    useEffect(() => {
        const fetchApplications = async () => {
            if (!user) {
                setIsAppsLoading(false);
                return;
            }

            try {
                const supabase = getSupabaseClient();
                const { data: rawApplications, error } = await supabase
                    .from('job_applications')
                    .select('*')
                    .eq('applicant_id', user.id);

                if (error || !rawApplications) {
                    console.error('Error fetching applications:', error);
                    setIsAppsLoading(false);
                    return;
                }

                // Enrich with job details
                const enriched: EnrichedApplication[] = await Promise.all(
                    (rawApplications as JobApplication[]).map(async (app) => {
                        const { data: jobData } = await supabase
                            .from('jobs')
                            .select('*')
                            .eq('id', app.jobId)
                            .single();
                        
                        if (jobData) {
                            return { ...app, jobDetails: jobData as Job };
                        }
                        return app;
                    })
                );

                setApplications(enriched);
            } catch (err) {
                console.error('Error:', err);
            } finally {
                setIsAppsLoading(false);
            }
        };

        fetchApplications();
    }, [user]);

    const isLoading = isUserLoading || isAppsLoading;

    if (isLoading) {
        return <ApplicationsPageSkeleton />;
    }

    if (!user) {
        return (
             <div className="text-center py-20">
                <FileText className="mx-auto h-16 w-16 text-muted-foreground" />
                <h2 className="mt-6 text-2xl font-semibold">Please Log In</h2>
                <p className="mt-2 text-muted-foreground">You need to be logged in to view your applications.</p>
                <Button asChild className="mt-6">
                    <Link href="/login">Log In</Link>
                </Button>
            </div>
        )
    }

    if (applications.length === 0) {
        return (
            <div className="text-center py-20">
                <FileText className="mx-auto h-16 w-16 text-muted-foreground" />
                <h2 className="mt-6 text-2xl font-semibold">No Applications Yet</h2>
                <p className="mt-2 text-muted-foreground">You haven't applied for any jobs. Find your next opportunity today!</p>
                <Button asChild className="mt-6">
                    <Link href="/jobs">Browse Jobs</Link>
                </Button>
            </div>
        )
    }

    return (
        <div>
            <CardHeader>
                <CardTitle className="text-2xl font-headline">My Applications</CardTitle>
                <CardDescription>Track the status of your job applications.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Job Title</TableHead>
                            <TableHead>Location</TableHead>
                            <TableHead>Date Applied</TableHead>
                            <TableHead className="text-right">Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {applications.map(app => (
                             <TableRow key={app.id}>
                                <TableCell className="font-medium">
                                    <Link href={`/jobs/${app.jobId}`} className="hover:underline text-primary">
                                        {app.jobDetails?.title || 'Job not found'}
                                    </Link>
                                </TableCell>
                                <TableCell>{app.jobDetails?.location || '-'}</TableCell>
                                <TableCell>{new Date(app.applicationDate).toLocaleDateString()}</TableCell>
                                <TableCell className="text-right">
                                    <Badge variant={getStatusVariant(app.status)} className="capitalize">{app.status}</Badge>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </div>
    );
}
