'use client';

import { CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useUser } from "@/lib/supabase/use-user";
import type { Land, UserProfile } from "@/lib/types";
import { useState, useEffect } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { getUserProfile } from "@/lib/supabase/db";
import Image from "next/image";
import { Handshake } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";

function AdminLandSkeleton() {
    return (
        <div>
            <CardHeader>
                <CardTitle className="text-2xl font-headline">Manage Land Listings</CardTitle>
                <CardDescription>A live view of all land available for lease.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Image</TableHead>
                            <TableHead>Title</TableHead>
                            <TableHead>Landowner ID</TableHead>
                            <TableHead>Location</TableHead>
                            <TableHead>Price</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[...Array(5)].map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-10 w-10 rounded-md" /></TableCell>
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

export default function AdminLandPage() {
    const { user, isUserLoading } = useUser();
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [isProfileLoading, setIsProfileLoading] = useState(true);
    const [lands, setLands] = useState<Land[]>([]);
    const [areLandsLoading, setAreLandsLoading] = useState(true);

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
        const fetchLands = async () => {
            try {
                const supabase = getSupabaseClient();
                const { data, error } = await supabase
                    .from('land_leases')
                    .select('*')
                    .order('created_at', { ascending: false });
                
                if (error) throw error;
                setLands(data || []);
            } catch (error) {
                console.error('Error fetching land listings:', error);
            } finally {
                setAreLandsLoading(false);
            }
        };
        fetchLands();
    }, []);

    const isLoading = isUserLoading || isProfileLoading || areLandsLoading;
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
        return <AdminLandSkeleton />;
    }

    return (
        <div>
            <CardHeader>
                <div className="flex items-center gap-4">
                    <CardTitle className="text-2xl font-headline">Manage Land Listings</CardTitle>
                    <Badge variant="outline" className="flex items-center gap-2 border-primary/50 text-primary">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary/75 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                        </span>
                        Live
                    </Badge>
                </div>
                <CardDescription>A complete view of all land listings on the platform.</CardDescription>
            </CardHeader>
            <CardContent>
                {lands && lands.length > 0 ? (
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Image</TableHead>
                                <TableHead>Title</TableHead>
                                <TableHead>Landowner ID</TableHead>
                                <TableHead>Location</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Area</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {lands.map(land => (
                                <TableRow key={land.id}>
                                     <TableCell>
                                        <Image 
                                            src={land.imageUrl || '/placeholder.jpg'} 
                                            alt={land.title}
                                            width={40}
                                            height={40}
                                            className="rounded-md object-cover"
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium">{land.title}</TableCell>
                                    <TableCell className="text-muted-foreground text-xs font-mono">{land.landownerId}</TableCell>
                                    <TableCell>{land.location}</TableCell>
                                    <TableCell>{land.price}</TableCell>
                                    <TableCell>{land.area}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                ) : (
                    <div className="text-center py-20 rounded-lg border-2 border-dashed">
                        <Handshake className="mx-auto h-12 w-12 text-muted-foreground" />
                        <h3 className="mt-4 text-lg font-medium">No Land Listed for Lease</h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                            When users list land for lease, it will appear here.
                        </p>
                    </div>
                )}
            </CardContent>
        </div>
    );
}
