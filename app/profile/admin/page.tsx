'use client';

import { CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useUser } from "@/lib/supabase/use-user";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getUserProfile } from "@/lib/supabase/db";

// This page will now redirect to the main admin dashboard page.
export default function AdminRootPage() {
    const { user, isUserLoading } = useUser();
    const router = useRouter();
    const [isProfileLoading, setIsProfileLoading] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        const checkAdmin = async () => {
            if (!user) {
                console.log('No user logged in');
                setIsProfileLoading(false);
                return;
            }

            try {
                console.log('Fetching profile for user:', user.id, user.email);
                const profile = await getUserProfile(user.id);
                console.log('User profile:', profile); // Debug log
                console.log('isAdmin value:', profile?.isAdmin); // Debug log
                setIsAdmin(profile?.isAdmin ?? false);
            } catch (error) {
                console.error('Error fetching profile:', error);
                setIsAdmin(false);
            } finally {
                setIsProfileLoading(false);
            }
        };

        if (!isUserLoading) {
            checkAdmin();
        }
    }, [user, isUserLoading]);

    useEffect(() => {
        if (!isUserLoading && !isProfileLoading) {
            if (isAdmin) {
                router.replace('/profile/admin/dashboard');
            } else {
                router.replace('/profile');
            }
        }
    }, [isAdmin, isUserLoading, isProfileLoading, router]);

    return (
        <div>
            <CardHeader>
                <CardTitle className="text-2xl font-headline">Admin Dashboard</CardTitle>
                <CardDescription>Redirecting to the admin dashboard...</CardDescription>
            </CardHeader>
            <CardContent>
                <p>Please wait...</p>
            </CardContent>
        </div>
    );
}
