'use client';

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Edit, Save, Wallet as WalletIcon, ChevronRight, Package } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useUser } from "@/lib/supabase/use-user";
import { getUserProfile, getKyc, getWallet, updateUserProfile } from "@/lib/supabase/db";
import type { UserProfile, KYC, Wallet } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useUserOrders } from "@/hooks/use-user-orders";

const getKycStatusVariant = (status?: string) => {
  switch (status) {
    case 'approved': return 'default';
    case 'pending': return 'outline';
    case 'rejected': return 'destructive';
    default: return 'secondary';
  }
}

export default function ProfileDashboardPage() {
    const { user, isUserLoading } = useUser();
    const { toast } = useToast();

    const [isEditing, setIsEditing] = useState(false);

    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [isProfileLoading, setIsProfileLoading] = useState(true);

    const [kycStatus, setKycStatus] = useState<KYC | null>(null);
    const [isKycLoading, setIsKycLoading] = useState(true);

    const [wallet, setWallet] = useState<Wallet | null>(null);
    const [isWalletLoading, setIsWalletLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            setUserProfile(null);
            setKycStatus(null);
            setWallet(null);
            setIsProfileLoading(false);
            setIsKycLoading(false);
            setIsWalletLoading(false);
            return;
        }

        let cancelled = false;

        setIsProfileLoading(true);
        setIsKycLoading(true);
        setIsWalletLoading(true);

        getUserProfile(user.id)
            .then((data) => { if (!cancelled) setUserProfile(data ?? null); })
            .catch(() => { if (!cancelled) setUserProfile(null); })
            .finally(() => { if (!cancelled) setIsProfileLoading(false); });

        getKyc(user.id)
            .then((data) => { if (!cancelled) setKycStatus(data ?? null); })
            .catch(() => { if (!cancelled) setKycStatus(null); })
            .finally(() => { if (!cancelled) setIsKycLoading(false); });

        getWallet(user.id)
            .then((data) => { if (!cancelled) setWallet(data ?? null); })
            .catch(() => { if (!cancelled) setWallet(null); })
            .finally(() => { if (!cancelled) setIsWalletLoading(false); });

        return () => { cancelled = true; };

    }, [user]);

    const [fullName, setFullName] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [address, setAddress] = useState("");

    useEffect(() => {
        if(userProfile) {
            setFullName(userProfile.fullName || (user as any)?.user_metadata?.full_name || user?.email || "");
            setPhoneNumber(userProfile.phoneNumber || "");
            setAddress(userProfile.address || "");
        }
    }, [userProfile, user]);


    const handleSave = async () => {
        if (!user) return;
        const updatedProfile = {
            fullName,
            phoneNumber,
            address,
        };

        try {
            await updateUserProfile(user.id, updatedProfile);
            setUserProfile((prev) => prev ? { ...prev, ...updatedProfile } : prev);
            toast({
                title: "Profile Updated",
                description: "Your personal information has been saved.",
            });
        } catch (err) {
            const errorMsg = err instanceof Error ? err.message : JSON.stringify(err);
            console.error("updateUserProfile error:", errorMsg);
            toast({
                title: "Update failed",
                description: errorMsg || "Could not save profile. Please try again.",
                variant: "destructive",
            });
        }

        setIsEditing(false);
    }
    
    const handleCancel = () => {
        setIsEditing(false);
        // Reset fields to their original values from userProfile
        if (userProfile) {
             setFullName(userProfile.fullName || (user as any)?.user_metadata?.full_name || user?.email || "");
            setPhoneNumber(userProfile.phoneNumber || "");
            setAddress(userProfile.address || "");
        }
    }

    const isLoading = isUserLoading || isProfileLoading || isKycLoading || isWalletLoading;

    if (isLoading) {
        return (
            <div className="space-y-8">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <Card><CardContent className="p-4"><Skeleton className="h-20 w-full" /></CardContent></Card>
                    <Card><CardContent className="p-4"><Skeleton className="h-20 w-full" /></CardContent></Card>
                    <Card><CardContent className="p-4"><Skeleton className="h-20 w-full" /></CardContent></Card>
                </div>
                <Card>
                    <CardHeader><Skeleton className="h-8 w-64" /><Skeleton className="h-4 w-48 mt-2" /></CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center gap-6">
                            <Skeleton className="h-20 w-20 rounded-full" />
                            <div className="space-y-2">
                                <Skeleton className="h-7 w-48" />
                                <Skeleton className="h-5 w-56" />
                            </div>
                        </div>
                        <div className="space-y-4">
                            <Skeleton className="h-10 w-full" />
                            <Skeleton className="h-20 w-full" />
                        </div>
                    </CardContent>
                </Card>
            </div>
        )
    }

    const userEmail = user?.email || "No email provided";
    const userInitials = (userProfile?.fullName || (user as any)?.user_metadata?.full_name || user?.email || "U").charAt(0).toUpperCase();
    
  return (
    <div className="space-y-8">
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-6">
             <Card className="hover:bg-muted/50 transition-colors">
                <Link href="/wallet" className="block h-full">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">Wallet Balance</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">₹{(wallet?.balance ?? 0).toFixed(2)}</div>
                        <p className="text-xs text-muted-foreground flex items-center">
                            View transactions <ChevronRight className="h-3 w-3 ml-1" />
                        </p>
                    </CardContent>
                </Link>
            </Card>
             <Card className="hover:bg-muted/50 transition-colors">
                 <Link href="/profile/orders" className="block h-full">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">My Orders</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-xl font-bold flex items-center gap-2">
                            <Package className="h-5 w-5 text-muted-foreground" />
                           <span>View All</span>
                        </div>
                        <p className="text-xs text-muted-foreground flex items-center">
                            Track your purchases <ChevronRight className="h-3 w-3 ml-1" />
                        </p>
                    </CardContent>
                </Link>
            </Card>
            <Card className="hover:bg-muted/50 transition-colors">
                 <Link href="/kyc" className="block h-full">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium">KYC Status</CardTitle>
                    </CardHeader>
                    <CardContent>
                         <div className="text-2xl font-bold capitalize flex items-center">
                           <Badge variant={getKycStatusVariant(kycStatus?.status)} className="text-lg">
                               {kycStatus?.status || 'Not Submitted'}
                           </Badge>
                        </div>
                        <p className={cn("text-xs flex items-center", kycStatus ? "text-muted-foreground" : "text-primary" )}>
                           {kycStatus ? 'View details' : 'Complete KYC now'} <ChevronRight className="h-3 w-3 ml-1" />
                        </p>
                    </CardContent>
                </Link>
            </Card>
        </section>

        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle className="text-2xl font-headline">Personal Information</CardTitle>
                    <CardDescription>Manage your personal details.</CardDescription>
                </div>
                 {isEditing ? (
                    <div className="flex gap-2">
                        <Button variant="outline" onClick={handleCancel}>Cancel</Button>
                        <Button onClick={handleSave}><Save className="h-4 w-4 mr-2" />Save</Button>
                    </div>
                ) : (
                    <Button variant="outline" size="icon" onClick={() => setIsEditing(true)} aria-label="Edit Profile">
                        <Edit className="h-4 w-4" />
                    </Button>
                )}
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center gap-6">
                    <Avatar className="h-20 w-20">
                        {((userProfile as any)?.photoFileName || (user as any)?.user_metadata?.avatar_url) && (
                            <AvatarImage src={(userProfile as any)?.photoFileName || (user as any)?.user_metadata?.avatar_url} alt={(userProfile as any)?.fullName || (user as any)?.user_metadata?.full_name || 'User'} data-ai-hint="person portrait" />
                        )}
                        <AvatarFallback>{userInitials}</AvatarFallback>
                    </Avatar>
                    <div className="w-full">
                        {isEditing ? (
                            <div className="space-y-2">
                                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Full Name" className="text-2xl font-semibold h-auto p-0 border-none focus-visible:ring-0 focus:bg-muted/50 rounded px-2 -mx-2" />
                                <p className="text-muted-foreground">{userEmail}</p>
                            </div>
                        ) : (
                            <div>
                                <h2 className="text-2xl font-semibold">{fullName}</h2>
                                <p className="text-muted-foreground">{userEmail}</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="text-sm font-medium text-muted-foreground mb-1 block">Phone Number</label>
                        {isEditing ? (
                            <Input value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="Your phone number" />
                        ) : (
                            <p>{phoneNumber || <span className="text-muted-foreground italic">Not provided</span>}</p>
                        )}
                    </div>
                    <div>
                        <label className="text-sm font-medium text-muted-foreground mb-1 block">Address</label>
                        {isEditing ? (
                            <Textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Your full address (Street, City, State - Pincode)" />
                        ) : (
                            <p className="whitespace-pre-wrap">{address || <span className="text-muted-foreground italic">Not provided</span>}</p>
                        )}
                    </div>
                </div>
            </CardContent>
        </Card>
    </div>
  );
}
