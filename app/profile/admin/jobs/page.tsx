'use client';

import { CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useUser } from "@/lib/supabase/use-user";
import type { Job, UserProfile } from "@/lib/types";
import { useState, useEffect } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { getUserProfile } from "@/lib/supabase/db";
import { Briefcase } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";

function AdminJobsSkeleton() {
    return (
        <div>
            <CardHeader>
                <CardTitle className="text-2xl font-headline">Manage Jobs</CardTitle>
                <CardDescription>A live view of all jobs posted on the platform.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Title</TableHead>
                            <TableHead>Employer ID</TableHead>
                            <TableHead>Location</TableHead>
                            <TableHead>Salary</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[...Array(5)].map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </div>
    )
}

export default function AdminJobsPage() {
    const { user, isUserLoading } = useUser();
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [jobs, setJobs] = useState<Job[]>([]);
    const [isProfileLoading, setIsProfileLoading] = useState(true);
    const [areJobsLoading, setAreJobsLoading] = useState(true);

    useEffect(() => {
        const fetchProfile = async () => {
            if (!user) {
                setIsProfileLoading(false);
                return;
            }
            try {
                const profile = await getUserProfile(user.id);
                setUserProfile(profile);
            } catch (error) {
                console.error('Error fetching profile:', error);
            } finally {
                setIsProfileLoading(false);
            }
        };

        if (!isUserLoading && user) {
            fetchProfile();
        }
    }, [user, isUserLoading]);

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const supabase = getSupabaseClient();
                const { data, error } = await supabase
                    .from('jobs')
                    .select('*')
                    .order('created_at', { ascending: false });
                if (error) throw error;
                setJobs((data || []) as Job[]);
            } catch (error) {
                console.error('Error fetching jobs:', error);
            } finally {
                setAreJobsLoading(false);
            }
        };

        fetchJobs();
    }, []);

    const isLoading = isUserLoading || isProfileLoading || areJobsLoading;
    const isAdmin = userProfile?.isAdmin === true;

    if (!isAdmin && !isLoading) {
        return (
            <div className="text-center py-20">
                <h2 className="text-2xl font-semibold">Access Denied</h2>
                <p className="mt-2 text-muted-foreground">You do not have permission to view this page.</p>
                 <Button asChild className="mt-6">
                    <Link href="/profile">Go to Dashboard</Link>
                </Button>
            </div>
        )
    }

    if (isLoading) {
        return <AdminJobsSkeleton />;
    }

    return (
        <div>
            <CardHeader>
                <div className="flex items-center gap-4">
                    <CardTitle className="text-2xl font-headline">Manage Jobs</CardTitle>
                    <Badge variant="outline" className="flex items-center gap-2 border-primary/50 text-primary">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary/75 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                        </span>
                        Live
                    </Badge>
                </div>
                <CardDescription>A complete view of all jobs posted on the platform.</CardDescription>
            </CardHeader>
            <CardContent>
                {jobs && jobs.length > 0 ? (
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Title</TableHead>
                                <TableHead>Employer ID</TableHead>
                                <TableHead>Location</TableHead>
                                <TableHead>Salary</TableHead>
                                <TableHead>Type</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {jobs.map(job => (
                                <TableRow key={job.id}>
                                    <TableCell className="font-medium">{job.title}</TableCell>
                                    <TableCell className="text-muted-foreground text-xs font-mono">{job.employerId}</TableCell>
                                    <TableCell>{job.location}</TableCell>
                                    <TableCell>{job.salary}</TableCell>
                                    <TableCell><Badge variant="secondary">{job.type}</Badge></TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                ) : (
                    <div className="text-center py-20 rounded-lg border-2 border-dashed">
                        <Briefcase className="mx-auto h-12 w-12 text-muted-foreground" />
                        <h3 className="mt-4 text-lg font-medium">No Jobs Posted</h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                            When users post jobs, they will appear here.
                        </p>
                    </div>
                )}
            </CardContent>
        </div>
    );
}
