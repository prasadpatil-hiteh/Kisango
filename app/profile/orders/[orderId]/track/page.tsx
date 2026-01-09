'use client';

import { useUser } from "@/lib/supabase/use-user";
import { notFound, useParams } from "next/navigation";
import type { Order } from "@/lib/types";
import { getSupabaseClient } from "@/lib/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle, Package, Truck, Home, XCircle } from "lucide-react";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

const orderStatuses = ["Pending", "Shipped", "Out for Delivery", "Delivered"];
const statusIcons = [Package, Truck, Truck, Home];

const getStatusIndex = (status: Order['status']) => {
    const index = orderStatuses.indexOf(status);
    if (index === -1 && (status === 'Cancelled' || status === 'Rejected')) {
        return -1; // Special case for Cancelled/Rejected
    }
    return index;
};

function TrackOrderPageSkeleton() {
    return (
        <div className="container mx-auto px-4 py-8">
            <Skeleton className="h-10 w-40 mb-4" />
            <Card className="max-w-4xl mx-auto">
                <CardHeader>
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-4 w-64 mt-1" />
                </CardHeader>
                <CardContent className="space-y-12 mt-4">
                    <div className="flex justify-between items-center">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="flex flex-col items-center">
                                <Skeleton className="h-12 w-12 rounded-full" />
                                <Skeleton className="h-4 w-24 mt-2" />
                            </div>
                        ))}
                    </div>
                    <div className="text-center">
                        <Skeleton className="h-6 w-56 mx-auto" />
                        <Skeleton className="h-4 w-48 mx-auto mt-2" />
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}

export default function TrackOrderPage() {
    const { user } = useUser();
    const params = useParams();
    const { orderId } = params;
    const [order, setOrder] = useState<Order | null>(null);
    const [isOrderLoading, setIsOrderLoading] = useState(true);

    useEffect(() => {
        const fetchOrder = async () => {
            if (!orderId || typeof orderId !== 'string' || !user) {
                setIsOrderLoading(false);
                return;
            }

            try {
                const supabase = getSupabaseClient();
                const { data, error } = await supabase
                    .from('orders')
                    .select('*')
                    .eq('id', orderId)
                    .eq('customerId', user.id)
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
    }, [orderId, user]);

    if (isOrderLoading) {
        return <TrackOrderPageSkeleton />;
    }
    
    if (!order) {
        notFound();
    }
    
    // Authorization check
    if (user && order && order.customerId !== user.id) {
        return (
             <div className="container mx-auto px-4 py-20 text-center">
                <h1 className="text-4xl font-bold font-headline">Access Denied</h1>
                <p className="text-muted-foreground mt-4">You do not have permission to view this order.</p>
                <Button asChild className="mt-8">
                    <Link href="/profile/orders">Go Back</Link>
                </Button>
            </div>
        )
    }

    const currentStatusIndex = getStatusIndex(order.status);
    const isCancelled = order.status === 'Cancelled' || order.status === 'Rejected';

    return (
        <div className="container mx-auto px-4 py-8">
             <Button variant="ghost" asChild className="mb-4">
                <Link href="/profile/orders"><ArrowLeft className="mr-2 h-4 w-4" />Back to Orders</Link>
            </Button>
            <Card className="max-w-4xl mx-auto">
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">Track Order #{order.id.substring(0,8)}</CardTitle>
                    <CardDescription>Placed on {new Date(order.orderDate).toLocaleDateString()}</CardDescription>
                </CardHeader>
                <CardContent className="mt-6">
                    {isCancelled ? (
                        <div className="text-center py-12 flex flex-col items-center gap-4 text-destructive">
                             <XCircle className="h-16 w-16" />
                             <h2 className="text-2xl font-bold">Order {order.status}</h2>
                             <p className="text-destructive/80">This order has been {order.status.toLowerCase()} and will not be delivered.</p>
                        </div>
                    ) : (
                    <>
                        <div className="relative flex justify-between items-start">
                            <div className="absolute top-6 left-0 w-full h-1 bg-muted-foreground/20" />
                            <div 
                                className="absolute top-6 left-0 h-1 bg-primary transition-all duration-500" 
                                style={{ width: `${(currentStatusIndex / (orderStatuses.length - 1)) * 100}%`}}
                            />
                            {orderStatuses.map((status, index) => {
                                const isActive = index <= currentStatusIndex;
                                const isCurrent = index === currentStatusIndex;
                                const Icon = statusIcons[index];

                                return (
                                    <div key={status} className="z-10 flex flex-col items-center w-24 text-center">
                                        <div className={cn(
                                            "h-12 w-12 rounded-full flex items-center justify-center transition-colors",
                                            isActive ? "bg-primary text-primary-foreground" : "bg-muted-foreground/20 text-muted-foreground"
                                        )}>
                                            {isActive ? <CheckCircle className="h-6 w-6" /> : <Icon className="h-6 w-6"/>}
                                        </div>
                                        <p className={cn(
                                            "mt-2 text-sm font-medium",
                                            isCurrent ? "text-primary" : isActive ? "text-foreground" : "text-muted-foreground"
                                        )}>
                                            {status}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="mt-12 text-center">
                            <p className="text-lg font-semibold">
                                {currentStatusIndex === 0 && "Your order has been placed and is waiting to be processed."}
                                {currentStatusIndex === 1 && "Your order has been shipped and is on its way."}
                                {currentStatusIndex === 2 && "Your order is out for delivery. It should arrive soon!"}
                                {currentStatusIndex === 3 && "Your order has been successfully delivered."}
                            </p>
                            <p className="text-muted-foreground text-sm mt-1">
                                Last updated: {new Date().toLocaleDateString()}
                            </p>
                        </div>
                    </>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
