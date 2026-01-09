'use client';

import { useUser } from "@/lib/supabase/use-user";
import { notFound, useParams } from "next/navigation";
import type { Order, UserProfile } from "@/lib/types";
import { useState, useEffect } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { getUserProfile } from "@/lib/supabase/db";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Printer, ArrowLeft } from "lucide-react";
import Logo from "@/components/logo";
import { Separator } from "@/components/ui/separator";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";


function InvoicePageSkeleton() {
    return (
        <div className="container mx-auto px-4 py-8">
            <div className="flex justify-between items-center mb-4">
                 <Skeleton className="h-10 w-40" />
                 <Skeleton className="h-10 w-28" />
            </div>
            <Card className="max-w-4xl mx-auto">
                <CardHeader className="flex-row justify-between items-start">
                    <div>
                        <Skeleton className="h-10 w-32 mb-2" />
                        <Skeleton className="h-6 w-48" />
                    </div>
                    <div className="text-right">
                        <Skeleton className="h-8 w-40" />
                        <Skeleton className="h-4 w-32 mt-2" />
                        <Skeleton className="h-4 w-32 mt-1" />
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <Separator />
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Skeleton className="h-4 w-24 mb-2" />
                            <Skeleton className="h-4 w-40" />
                            <Skeleton className="h-4 w-32 mt-1" />
                        </div>
                        <div>
                            <Skeleton className="h-4 w-24 mb-2" />
                            <Skeleton className="h-4 w-40" />
                        </div>
                    </div>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead><Skeleton className="h-4 w-32" /></TableHead>
                                <TableHead><Skeleton className="h-4 w-16" /></TableHead>
                                <TableHead><Skeleton className="h-4 w-16" /></TableHead>
                                <TableHead className="text-right"><Skeleton className="h-4 w-20" /></TableHead>
                            </TableRow>
                        </TableHeader>
                         <TableBody>
                            {[...Array(2)].map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                                    <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                                    <TableCell><Skeleton className="h-5 w-16" /></TableCell>
                                    <TableCell className="text-right"><Skeleton className="h-5 w-20" /></TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    <div className="flex justify-end">
                        <div className="w-full max-w-sm space-y-2">
                             <div className="flex justify-between"><Skeleton className="h-4 w-20" /><Skeleton className="h-4 w-24" /></div>
                             <div className="flex justify-between"><Skeleton className="h-4 w-20" /><Skeleton className="h-4 w-12" /></div>
                             <Separator />
                             <div className="flex justify-between"><Skeleton className="h-6 w-20" /><Skeleton className="h-6 w-24" /></div>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}


export default function AdminInvoicePage() {
    const { user, isUserLoading } = useUser();
    const params = useParams();
    const { orderId } = params;
    const [adminProfile, setAdminProfile] = useState<UserProfile | null>(null);
    const [isAdminProfileLoading, setIsAdminProfileLoading] = useState(true);
    const [order, setOrder] = useState<Order | null>(null);
    const [isOrderLoading, setIsOrderLoading] = useState(true);
    const [customerProfile, setCustomerProfile] = useState<UserProfile | null>(null);
    const [isProfileLoading, setIsProfileLoading] = useState(true);

    useEffect(() => {
        const fetchAdminProfile = async () => {
            if (!user) {
                setIsAdminProfileLoading(false);
                return;
            }
            try {
                const profile = await getUserProfile(user.id);
                setAdminProfile(profile);
            } catch (error) {
                console.error('Error fetching admin profile:', error);
            } finally {
                setIsAdminProfileLoading(false);
            }
        };
        if (!isUserLoading && user) {
            fetchAdminProfile();
        }
    }, [user, isUserLoading]);

    useEffect(() => {
        const fetchOrder = async () => {
            if (!orderId || typeof orderId !== 'string') {
                setIsOrderLoading(false);
                return;
            }
            try {
                const supabase = getSupabaseClient();
                const { data, error } = await supabase
                    .from('orders')
                    .select('*')
                    .eq('id', orderId)
                    .single();
                
                if (error) throw error;
                setOrder(data);
            } catch (error) {
                console.error('Error fetching order:', error);
            } finally {
                setIsOrderLoading(false);
            }
        };
        fetchOrder();
    }, [orderId]);

    useEffect(() => {
        const fetchCustomerProfile = async () => {
            if (order) {
                setIsProfileLoading(true);
                try {
                    const profile = await getUserProfile(order.customerId);
                    setCustomerProfile(profile);
                } catch (error) {
                    console.error('Error fetching customer profile:', error);
                } finally {
                    setIsProfileLoading(false);
                }
            }
        };
        fetchCustomerProfile();
    }, [order]);

    const isLoading = isOrderLoading || isProfileLoading || isAdminProfileLoading;
    const isAdmin = adminProfile?.isAdmin === true;

    if (isLoading) {
       return <InvoicePageSkeleton />;
    }

    if (!order) {
        notFound();
    }
    
    // Authorization check
    if (!isAdmin) {
        return (
             <div className="container mx-auto px-4 py-20 text-center">
                <h1 className="text-4xl font-bold font-headline">Access Denied</h1>
                <p className="text-muted-foreground mt-4">You do not have permission to view this invoice.</p>
                <Button asChild className="mt-8">
                    <Link href="/profile/orders">Go Back</Link>
                </Button>
            </div>
        )
    }

    const subtotal = order.items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    const deliveryFee = order.total - subtotal;

    return (
        <div className="bg-background print:bg-white">
            <div className="container mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-4 print:hidden">
                    <Button variant="ghost" asChild>
                        <Link href="/profile/admin/orders"><ArrowLeft className="mr-2 h-4 w-4" />Back to All Orders</Link>
                    </Button>
                    <Button onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" />Print Invoice</Button>
                </div>

                <Card className="max-w-4xl mx-auto print:shadow-none print:border-none">
                    <CardHeader className="flex-row justify-between items-start bg-muted/30 p-6">
                        <div>
                            <Logo />
                            <h1 className="text-3xl font-bold font-headline mt-4">Invoice</h1>
                        </div>
                        <div className="text-right">
                            <p className="text-lg font-semibold">Order #{order.id.substring(0, 8)}</p>
                            <p className="text-sm text-muted-foreground">Date: {new Date(order.orderDate).toLocaleDateString()}</p>
                            <p className="text-sm text-muted-foreground">Status: <span className="font-medium text-foreground">{order.status}</span></p>
                        </div>
                    </CardHeader>
                    <CardContent className="p-6 space-y-8">
                        
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="font-semibold text-muted-foreground">Billed To</p>
                                <p className="font-bold">{customerProfile?.fullName}</p>
                                <p className="text-sm">{customerProfile?.email}</p>
                            </div>
                             <div>
                                <p className="font-semibold text-muted-foreground">Shipping To</p>
                                <div className="text-sm">{order.shippingAddress.split(',').map((line, i) => <span key={i} className="block">{line.trim()}</span>)}</div>
                            </div>
                        </div>

                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Product</TableHead>
                                    <TableHead>Quantity</TableHead>
                                    <TableHead>Unit Price</TableHead>
                                    <TableHead className="text-right">Total</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {order.items.map(item => (
                                    <TableRow key={item.product.id}>
                                        <TableCell>{item.product.name}</TableCell>
                                        <TableCell>{item.quantity}</TableCell>
                                        <TableCell>₹{item.product.price.toFixed(2)}</TableCell>
                                        <TableCell className="text-right">₹{(item.product.price * item.quantity).toFixed(2)}</TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>

                        <div className="flex justify-end">
                            <div className="w-full max-w-sm space-y-2">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Subtotal</span>
                                    <span>₹{subtotal.toFixed(2)}</span>
                                </div>
                                 <div className="flex justify-between">
                                    <span className="text-muted-foreground">Delivery Fee</span>
                                    <span>₹{deliveryFee.toFixed(2)}</span>
                                </div>
                                <Separator />
                                <div className="flex justify-between font-bold text-lg">
                                    <span>Grand Total</span>
                                    <span>₹{order.total.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </CardContent>
                    <CardFooter className="bg-muted/30 p-6 text-center text-xs text-muted-foreground">
                        <p>Thank you for your purchase! If you have any questions, please contact support@kisango.com.</p>
                    </CardFooter>
                </Card>
            </div>
        </div>
    );
}
