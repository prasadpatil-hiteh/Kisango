'use client';

import { CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useUser } from "@/lib/supabase/use-user";
import type { Product, UserProfile } from "@/lib/types";
import { useState, useEffect } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { getUserProfile } from "@/lib/supabase/db";
import Image from "next/image";
import { Sprout } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Button } from "@/components/ui/button";

function AdminProductsSkeleton() {
    return (
        <div>
            <CardHeader>
                <CardTitle className="text-2xl font-headline">Manage Products</CardTitle>
                <CardDescription>A live view of all products available on the market.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Image</TableHead>
                            <TableHead>Name</TableHead>
                            <TableHead>Seller ID</TableHead>
                            <TableHead>Price</TableHead>
                            <TableHead>Stock</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {[...Array(5)].map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-10 w-10 rounded-md" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-12" /></TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </div>
    )
}

export default function AdminProductsPage() {
    const { user, isUserLoading } = useUser();
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [isProfileLoading, setIsProfileLoading] = useState(true);
    const [products, setProducts] = useState<Product[]>([]);
    const [areProductsLoading, setAreProductsLoading] = useState(true);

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
        const fetchProducts = async () => {
            try {
                const supabase = getSupabaseClient();
                const { data, error } = await supabase
                    .from('products')
                    .select('*')
                    .order('created_at', { ascending: false });
                
                if (error) throw error;
                setProducts(data || []);
            } catch (error) {
                console.error('Error fetching products:', error);
            } finally {
                setAreProductsLoading(false);
            }
        };
        fetchProducts();
    }, []);

    const isLoading = isUserLoading || isProfileLoading || areProductsLoading;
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
        return <AdminProductsSkeleton />;
    }

    return (
        <div>
            <CardHeader>
                <div className="flex items-center gap-4">
                    <CardTitle className="text-2xl font-headline">Manage Products</CardTitle>
                    <Badge variant="outline" className="flex items-center gap-2 border-primary/50 text-primary">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary/75 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                        </span>
                        Live
                    </Badge>
                </div>
                <CardDescription>A complete view of all products listed on the platform.</CardDescription>
            </CardHeader>
            <CardContent>
                {products && products.length > 0 ? (
                     <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Image</TableHead>
                                <TableHead>Name</TableHead>
                                <TableHead>Seller</TableHead>
                                <TableHead className="text-right">Price</TableHead>
                                <TableHead className="text-right">Stock</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {products.map(product => (
                                <TableRow key={product.id}>
                                    <TableCell>
                                        <Image 
                                            src={product.imageUrl || '/placeholder.jpg'} 
                                            alt={product.name}
                                            width={40}
                                            height={40}
                                            className="rounded-md object-cover"
                                        />
                                    </TableCell>
                                    <TableCell className="font-medium">{product.name}</TableCell>
                                    <TableCell>
                                        <p className="text-sm">{product.seller}</p>
                                        <p className="text-xs text-muted-foreground font-mono">{product.sellerId}</p>
                                    </TableCell>
                                    <TableCell className="text-right font-semibold">₹{product.price.toFixed(2)} / {product.unit}</TableCell>
                                    <TableCell className="text-right">{product.quantity}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                ) : (
                    <div className="text-center py-20 rounded-lg border-2 border-dashed">
                        <Sprout className="mx-auto h-12 w-12 text-muted-foreground" />
                        <h3 className="mt-4 text-lg font-medium">No Products Listed</h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                            When users list products, they will appear here.
                        </p>
                    </div>
                )}
            </CardContent>
        </div>
    );
}
