'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useUser } from "@/lib/supabase/use-user";
import type { Order } from "@/lib/types";
import { Package, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useUserOrders } from "@/hooks/use-user-orders";

const getStatusVariant = (status: Order['status']) => {
  switch (status) {
    case 'Delivered': return 'default';
    case 'Shipped': return 'secondary';
    case 'Pending': return 'outline';
    case 'Cancelled': return 'destructive';
    default: return 'default';
  }
}

function OrdersPageSkeleton() {
    return (
        <div>
            <CardHeader>
                <CardTitle className="text-2xl font-headline">My Orders</CardTitle>
                <CardDescription>View and track your past orders.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="border rounded-lg">
                        <div className="p-4 flex justify-between items-center">
                            <div className="space-y-2">
                                <Skeleton className="h-5 w-48" />
                                <Skeleton className="h-4 w-32" />
                            </div>
                            <div className="flex items-center gap-4">
                                <Skeleton className="h-8 w-24" />
                                <Skeleton className="h-6 w-20 rounded-full" />
                            </div>
                        </div>
                    </div>
                ))}
            </CardContent>
        </div>
    )
}

export default function OrdersPage() {
    const { user, isUserLoading } = useUser();
    const { orders, isLoading: isOrdersLoading } = useUserOrders();

    if (isUserLoading || (user && isOrdersLoading)) {
        return <OrdersPageSkeleton />;
    }

    if (!user) {
        return (
             <div className="text-center py-20">
                <Package className="mx-auto h-16 w-16 text-muted-foreground" />
                <h2 className="mt-6 text-2xl font-semibold">Please Log In</h2>
                <p className="mt-2 text-muted-foreground">You need to be logged in to view your orders.</p>
                <Button asChild className="mt-6">
                    <Link href="/login">Log In</Link>
                </Button>
            </div>
        )
    }

    if (!orders || orders.length === 0) {
        return (
            <div className="text-center py-20">
                <Package className="mx-auto h-16 w-16 text-muted-foreground" />
                <h2 className="mt-6 text-2xl font-semibold">No Orders Yet</h2>
                <p className="mt-2 text-muted-foreground">You haven't placed any orders. Start shopping to see them here.</p>
                <Button asChild className="mt-6">
                    <Link href="/market">Start Shopping</Link>
                </Button>
            </div>
        )
    }

    return (
        <div>
            <CardHeader>
                <CardTitle className="text-2xl font-headline">My Orders</CardTitle>
                <CardDescription>View and track your past orders.</CardDescription>
            </CardHeader>
            <CardContent>
                <Accordion type="single" collapsible className="w-full space-y-4">
                {orders.map(order => (
                    <AccordionItem value={order.id} key={order.id} className="border rounded-lg bg-card">
                        <AccordionTrigger className="p-4 hover:no-underline">
                            <div className="flex justify-between items-center w-full">
                                <div className="text-left">
                                    <p className="font-semibold text-primary">Order #{order.id.substring(0,8)}</p>
                                    <p className="text-sm text-muted-foreground">Placed on {new Date(order.orderDate).toLocaleDateString()}</p>
                                </div>
                                <div className="flex items-center gap-4">
                                   <p className="text-lg font-bold">₹{order.total.toFixed(2)}</p>
                                   <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
                                </div>
                            </div>
                        </AccordionTrigger>
                        <AccordionContent className="p-4 border-t">
                            <p className="font-semibold mb-2">Shipping to:</p>
                            <p className="text-sm text-muted-foreground mb-4">{order.shippingAddress}</p>
                            <p className="font-semibold mb-4">Items in this order:</p>
                            <div className="space-y-4">
                                {order.items.map(item => {
                                    const imageUrl = item.product.imageUrl || "/placeholder.jpg";
                                    return (
                                    <div key={item.product.id} className="flex justify-between items-center">
                                        <div className="flex items-center gap-4">
                                            <Image
                                                src={imageUrl}
                                                alt={item.product.name}
                                                width={60}
                                                height={60}
                                                className="rounded-md object-cover"
                                            />
                                            <div>
                                                <p className="font-semibold">{item.product.name}</p>
                                                <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
                                            </div>
                                        </div>
                                        <p className="font-semibold">₹{(item.product.price * item.quantity).toFixed(2)}</p>
                                    </div>
                                )})}
                            </div>
                            <div className="flex justify-end gap-4 mt-6">
                                <Button variant="outline" asChild>
                                    <Link href={`/profile/orders/${order.id}/invoice`}>View Invoice</Link>
                                </Button>
                                <Button asChild>
                                    <Link href={`/profile/orders/${order.id}/track`}>
                                        <Truck className="mr-2 h-4 w-4" />
                                        Track Order
                                    </Link>
                                </Button>
                            </div>
                        </AccordionContent>
                    </AccordionItem>
                ))}
                </Accordion>
            </CardContent>
        </div>
    );
}
