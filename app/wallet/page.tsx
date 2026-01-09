"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { Copy, Gift, Wallet as WalletIcon, Package, ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import { useUser } from "@/lib/supabase/use-user";
import { getWallet, getTransactionsForUser } from "@/lib/supabase/db";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import type { Wallet, Transaction } from "@/lib/types";
import { useState, useEffect } from "react";


function WalletPageSkeleton() {
    return (
        <div className="container mx-auto px-4 py-8">
            <div className="text-center mb-10">
                <h1 className="text-4xl font-bold font-headline">My Wallet</h1>
                <p className="text-muted-foreground mt-2">Manage your funds and transactions.</p>
            </div>
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <Card>
                        <CardHeader>
                            <Skeleton className="h-6 w-48" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-12 w-64 mb-6" />
                            <div className="flex gap-4">
                                <Skeleton className="h-10 w-28" />
                                <Skeleton className="h-10 w-28" />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader><CardTitle>Transaction History</CardTitle></CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Description</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead className="text-right">Amount</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {[...Array(4)].map((_, i) => (
                                        <TableRow key={i}>
                                            <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                                            <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                                            <TableCell className="text-right"><Skeleton className="h-4 w-16" /></TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>
                <div className="lg:col-span-1">
                    <Card>
                        <CardHeader>
                             <Skeleton className="h-6 w-32" />
                             <Skeleton className="h-4 w-full mt-2" />
                             <Skeleton className="h-4 w-3/4" />
                        </CardHeader>
                        <CardContent>
                            <Skeleton className="h-4 w-24 mb-2" />
                            <Skeleton className="h-12 w-full" />
                        </CardContent>
                    </Card>
                </div>
             </div>
        </div>
    )
}

const TransactionIcon = ({ type, description }: { type: 'credit' | 'debit', description: string }) => {
    if (description === 'Welcome Bonus') {
        return <div className="p-2 bg-green-100 dark:bg-green-900/50 rounded-full"><Gift className="h-5 w-5 text-green-600 dark:text-green-400" /></div>
    }
    if (type === 'credit') {
         return <div className="p-2 bg-green-100 dark:bg-green-900/50 rounded-full"><ArrowUpCircle className="h-5 w-5 text-green-600 dark:text-green-400" /></div>
    }
    if (type === 'debit') {
        return <div className="p-2 bg-red-100 dark:bg-red-900/50 rounded-full"><ArrowDownCircle className="h-5 w-5 text-red-600 dark:text-red-400" /></div>
    }
    return <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-full"><WalletIcon className="h-5 w-5 text-gray-500" /></div>;
}


export default function WalletPage() {
    const { toast } = useToast();
    const { user, isUserLoading } = useUser();
    const referralCode = "KISANGO123";

    const [wallet, setWallet] = useState<Wallet | null>(null);
    const [transactions, setTransactions] = useState<Transaction[] | null>(null);
    const [isWalletLoading, setIsWalletLoading] = useState(true);
    const [areTransactionsLoading, setAreTransactionsLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            setWallet(null);
            setTransactions(null);
            setIsWalletLoading(false);
            setAreTransactionsLoading(false);
            return;
        }

        let cancelled = false;
        setIsWalletLoading(true);
        setAreTransactionsLoading(true);

        getWallet(user.id)
            .then((data) => { if (!cancelled) setWallet(data ?? null); })
            .catch(() => { if (!cancelled) setWallet(null); })
            .finally(() => { if (!cancelled) setIsWalletLoading(false); });

        getTransactionsForUser(user.id)
            .then((data) => { if (!cancelled) setTransactions(data); })
            .catch(() => { if (!cancelled) setTransactions([]); })
            .finally(() => { if (!cancelled) setAreTransactionsLoading(false); });

        return () => { cancelled = true; };
    }, [user]);
    const copyToClipboard = () => {
        navigator.clipboard.writeText(referralCode);
        toast({ title: "Copied!", description: "Referral code copied to clipboard." });
    }
    
    const isLoading = isUserLoading || isWalletLoading || areTransactionsLoading;

    if (isLoading && !wallet && !transactions) {
        return <WalletPageSkeleton />
    }

    if (!user) {
        return (
             <div className="text-center py-20">
                <Package className="mx-auto h-16 w-16 text-muted-foreground" />
                <h2 className="mt-6 text-2xl font-semibold">Please Log In</h2>
                <p className="mt-2 text-muted-foreground">You need to be logged in to view your wallet.</p>
                <Button asChild className="mt-6">
                    <Link href="/login">Log In</Link>
                </Button>
            </div>
        )
    }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold font-headline">My Wallet</h1>
        <p className="text-muted-foreground mt-2">Manage your funds and transactions.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
            <Card className="bg-gradient-to-br from-primary/90 to-primary text-primary-foreground">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <WalletIcon />
                        Available Balance
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-5xl font-bold">₹{(wallet?.balance ?? 0).toFixed(2)}</p>
                    <div className="mt-6 flex gap-4">
                        <Button variant="secondary">Add Funds</Button>
                        <Button variant="outline" className="bg-transparent text-primary-foreground border-primary-foreground/50 hover:bg-primary-foreground/10">Withdraw</Button>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Transaction History</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[60%]">Description</TableHead>
                                <TableHead>Date</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading && [...Array(4)].map((_, i) => (
                                <TableRow key={i}>
                                    <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                    <TableCell className="text-right"><Skeleton className="h-5 w-16" /></TableCell>
                                </TableRow>
                            ))}
                            {transactions?.map((tx) => (
                                <TableRow key={tx.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-4">
                                            <TransactionIcon type={tx.type} description={tx.description} />
                                            <div>
                                                <p className="font-medium">{tx.description.startsWith("Order #") ? `Order Payment` : tx.description}</p>
                                                <p className="text-sm text-muted-foreground">{tx.description.startsWith("Order #") ? tx.description : `Transaction ID: ${tx.id.substring(0,8)}`}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">{new Date(tx.date).toLocaleDateString()}</TableCell>
                                    <TableCell className={cn("text-right font-bold", tx.type === 'credit' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-500')}>
                                       {tx.type === 'credit' ? '+' : '-'} ₹{Math.abs(tx.amount).toFixed(2)}
                                    </TableCell>
                                </TableRow>
                            ))}
                             {!isLoading && transactions?.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center h-24">No transactions yet.</TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-1">
             <Card className="bg-accent/30 border-accent">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-accent-foreground/80">
                        <Gift className="text-accent" />
                        Refer & Earn
                    </CardTitle>
                    <CardDescription>
                        Share your referral code and earn rewards when your friends make their first purchase!
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground mb-2">Your Referral Code</p>
                    <div className="flex items-center gap-2 p-3 border-2 border-dashed border-accent rounded-lg bg-background">
                        <p className="text-lg font-mono font-bold text-primary flex-grow">{referralCode}</p>
                        <Button size="icon" variant="ghost" onClick={copyToClipboard}>
                            <Copy className="h-5 w-5"/>
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
