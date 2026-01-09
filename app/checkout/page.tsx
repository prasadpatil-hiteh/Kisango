"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { v4 as uuidv4 } from 'uuid';
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { useCart } from "@/hooks/use-cart";
import { useUser } from "@/lib/supabase/use-user";
import { insertOrder, getWallet, getUserProfile, insertTransaction, updateWallet } from "@/lib/supabase/db";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import type { Wallet, UserProfile } from "@/lib/types";
import { Wallet as WalletIcon, CreditCard, Truck } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { sendOrderConfirmation } from "@/ai/flows/send-order-confirmation-flow";
import { Loader2 } from "lucide-react";


const addressSchema = z.object({
  name: z.string().min(2, "Name is required."),
  address: z.string().min(5, "Address is required."),
  city: z.string().min(2, "City is required."),
  state: z.string().min(2, "State is required."),
  pincode: z.string().length(6, "A valid 6-digit pincode is required."),
  phone: z.string().min(10, "A valid 10-digit phone number is required."),
});

function CheckoutSkeleton() {
    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold font-headline mb-8">Checkout</h1>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
                <div className="lg:col-span-2">
                    <Card>
                        <CardHeader>
                            <CardTitle>Shipping Address</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <Skeleton className="h-10 w-full" />
                            <Skeleton className="h-20 w-full" />
                             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <Skeleton className="h-10 w-full" />
                                <Skeleton className="h-10 w-full" />
                                <Skeleton className="h-10 w-full" />
                            </div>
                            <Skeleton className="h-10 w-full" />
                            <Skeleton className="h-12 w-full mt-8" />
                        </CardContent>
                    </Card>
                </div>
                <div className="lg:col-span-1 space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Order Summary</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {[...Array(3)].map((_, i) => (
                                <div key={i} className="flex justify-between items-center text-sm">
                                    <Skeleton className="h-4 w-32" />
                                    <Skeleton className="h-4 w-16" />
                                </div>
                            ))}
                            <hr/>
                            <div className="flex justify-between"><Skeleton className="h-4 w-20" /><Skeleton className="h-4 w-16" /></div>
                            <div className="flex justify-between"><Skeleton className="h-4 w-24" /><Skeleton className="h-4 w-12" /></div>
                            <hr/>
                            <div className="flex justify-between font-bold text-lg"><Skeleton className="h-6 w-16" /><Skeleton className="h-6 w-20" /></div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}

export default function CheckoutPage() {
  const { toast } = useToast();
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const { cart, isLoading: isCartLoading, clearCart } = useCart();
  const [paymentMethod, setPaymentMethod] = useState('wallet');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [isWalletLoading, setIsWalletLoading] = useState(true);

  const form = useForm<z.infer<typeof addressSchema>>({
    resolver: zodResolver(addressSchema),
    defaultValues: { name: "", address: "", city: "", state: "", pincode: "", phone: "" },
  });

  useEffect(() => {
    if (!user) {
      setUserProfile(null);
      setWallet(null);
      setIsProfileLoading(false);
      setIsWalletLoading(false);
      return;
    }

    let cancelled = false;
    setIsProfileLoading(true);
    setIsWalletLoading(true);

    getUserProfile(user.id)
      .then((data) => { if (!cancelled) setUserProfile(data ?? null); })
      .catch(() => { if (!cancelled) setUserProfile(null); })
      .finally(() => { if (!cancelled) setIsProfileLoading(false); });

    getWallet(user.id)
      .then((data) => { if (!cancelled) setWallet(data ?? null); })
      .catch(() => { if (!cancelled) setWallet(null); })
      .finally(() => { if (!cancelled) setIsWalletLoading(false); });

    return () => { cancelled = true; };
  }, [user]);

  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const deliveryFee = subtotal > 0 ? 50 : 0;
  const total = subtotal + deliveryFee;

  useEffect(() => {
    if (userProfile) {
        const addressParts = userProfile.address?.split(',') || [];
        const statePincode = addressParts[2]?.split('-') || [];
        form.reset({
            name: userProfile.fullName || '',
            phone: userProfile.phoneNumber || '',
            address: addressParts[0]?.trim() || '',
            city: addressParts[1]?.trim() || '',
            state: statePincode[0]?.trim() || '',
            pincode: statePincode[1]?.trim() || '',
        })
    }
  }, [userProfile, form]);

  async function onSubmit(values: z.infer<typeof addressSchema>) {
    if (!user) {
        toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to place an order.' });
        return;
    }
    
    setIsSubmitting(true);

    if (paymentMethod === 'wallet') {
      if (!wallet || wallet.balance < total) {
        toast({
            variant: 'destructive',
            title: 'Insufficient Funds',
            description: 'Your wallet balance is too low to complete this purchase.',
        });
        setIsSubmitting(false);
        return;
      }
    }
    
    try {
      const orderId = uuidv4();
      const newOrder = {
          id: orderId,
          customerId: user.id,
          orderDate: new Date().toISOString(),
          status: "Pending",
          shippingAddress: `${values.name}, ${values.address}, ${values.city}, ${values.state} - ${values.pincode}`,
          items: cart.map(({id, ...rest}) => rest),
          total: total,
          paymentMethod: paymentMethod,
      };

      await insertOrder(newOrder);

      if (paymentMethod === 'wallet' && wallet) {
        const newBalance = wallet.balance - total;
        await updateWallet(user.id, newBalance);

        await insertTransaction(user.id, {
          id: uuidv4(),
          date: new Date().toISOString(),
          description: `Order #${orderId.substring(0, 8)}`,
          amount: -total,
          type: 'debit',
        });
      }

      try {
          await sendOrderConfirmation({
              orderId: orderId,
              phoneNumber: values.phone,
              total: total
          });
      } catch (e) {
          console.error("Failed to send order confirmation:", e);
      }
      
      toast({
        title: "Order Placed Successfully!",
        description: "Thank you for shopping with Kisango!",
      });

      clearCart();
      router.push("/profile/orders");
    } catch (err) {
      console.error("Order submission failed", err);
      const errorMsg = err instanceof Error ? err.message : JSON.stringify(err);
      toast({
        variant: 'destructive',
        title: 'Order Failed',
        description: `Could not place order: ${errorMsg}`,
      });
    } finally {
      setIsSubmitting(false);
    }
  }


  if (isUserLoading || (user && (isCartLoading || isWalletLoading || isProfileLoading))) {
    return <CheckoutSkeleton />;
  }

  if (!user) {
    return (
        <div className="container mx-auto px-4 py-20 text-center">
            <h1 className="text-4xl font-bold font-headline">Please Log In</h1>
            <p className="text-muted-foreground mt-4">You need to be logged in to checkout.</p>
            <Button asChild className="mt-8">
                <Link href="/login">Log In</Link>
            </Button>
        </div>
    )
  }

  if (cart.length === 0) {
     return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-4xl font-bold font-headline">Your Cart is Empty</h1>
        <p className="text-muted-foreground mt-4">Add items to your cart before checking out.</p>
        <Button asChild className="mt-8">
          <Link href="/market">Start Shopping</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold font-headline mb-8">Checkout</h1>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
        <div className="lg:col-span-2">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    <Card>
                        <CardHeader>
                            <CardTitle>Shipping Address</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <FormField control={form.control} name="name" render={({ field }) => (
                                <FormItem><FormLabel>Full Name</FormLabel><FormControl><Input placeholder="Your full name" {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <FormField control={form.control} name="address" render={({ field }) => (
                                <FormItem><FormLabel>Address</FormLabel><FormControl><Textarea placeholder="Street, house/apartment number" {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <FormField control={form.control} name="city" render={({ field }) => (
                                    <FormItem><FormLabel>City</FormLabel><FormControl><Input placeholder="Your city" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name="state" render={({ field }) => (
                                    <FormItem><FormLabel>State</FormLabel><FormControl><Input placeholder="Your state" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                                <FormField control={form.control} name="pincode" render={({ field }) => (
                                    <FormItem><FormLabel>Pincode</FormLabel><FormControl><Input placeholder="6-digit pincode" {...field} /></FormControl><FormMessage /></FormItem>
                                )} />
                            </div>
                            <FormField control={form.control} name="phone" render={({ field }) => (
                                <FormItem><FormLabel>Phone Number</FormLabel><FormControl><Input type="tel" placeholder="For delivery updates" {...field} /></FormControl><FormMessage /></FormItem>
                            )} />
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Payment Method</CardTitle>
                            <CardDescription>Choose how you'd like to pay.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <Label htmlFor="wallet" className="flex flex-col items-start gap-3 rounded-md border p-4 hover:bg-accent hover:text-accent-foreground has-[:checked]:border-primary has-[:checked]:bg-primary/5 cursor-pointer">
                                    <RadioGroupItem value="wallet" id="wallet" />
                                    <div className="flex items-center gap-3">
                                        <WalletIcon className="h-6 w-6 text-primary" />
                                        <div className="font-bold">Pay with Wallet</div>
                                    </div>
                                    <p className="text-sm text-muted-foreground">Balance: ₹{(wallet?.balance ?? 0).toFixed(2)}</p>
                                </Label>
                                <Label htmlFor="cod" className="flex flex-col items-start gap-3 rounded-md border p-4 hover:bg-accent hover:text-accent-foreground has-[:checked]:border-primary has-[:checked]:bg-primary/5 cursor-pointer">
                                    <RadioGroupItem value="cod" id="cod" />
                                     <div className="flex items-center gap-3">
                                        <Truck className="h-6 w-6 text-primary" />
                                        <div className="font-bold">Cash on Delivery</div>
                                    </div>
                                    <p className="text-sm text-muted-foreground">Pay with cash upon delivery.</p>
                                </Label>
                            </RadioGroup>
                        </CardContent>
                    </Card>
                    <Button type="submit" size="lg" className="w-full mt-8" disabled={isSubmitting}>
                        {isSubmitting ? (
                            <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Placing Order...</>
                        ) : "Place Order" }
                    </Button>
                </form>
            </Form>
        </div>
        <div className="lg:col-span-1 space-y-8 sticky top-24">
            <Card>
                <CardHeader>
                    <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {cart.map(item => (
                        <div key={item.product.id} className="flex justify-between items-center text-sm">
                            <p>{item.product.name} <span className="text-muted-foreground">x {item.quantity}</span></p>
                            <p>₹{(item.product.price * item.quantity).toFixed(2)}</p>
                        </div>
                    ))}
                    <hr/>
                    <div className="flex justify-between"><p className="text-muted-foreground">Subtotal</p><p>₹{subtotal.toFixed(2)}</p></div>
                    <div className="flex justify-between"><p className="text-muted-foreground">Delivery</p><p>₹{deliveryFee.toFixed(2)}</p></div>
                    <hr/>
                    <div className="flex justify-between font-bold text-lg"><p>Total</p><p>₹{total.toFixed(2)}</p></div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
