'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartConfig,
} from '@/components/ui/chart';
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useUser } from '@/lib/supabase/use-user';
import type { Job, Order, Product, UserProfile } from '@/lib/types';
import {
  Briefcase,
  Sprout,
  IndianRupee,
  ShoppingCart,
  DollarSign,
} from 'lucide-react';
import { useMemo, useState, useEffect } from 'react';
import { getSupabaseClient } from '@/lib/supabase/client';
import { getUserProfile, getTodaysOrders, getTodaysJobs, getTodaysApplications } from '@/lib/supabase/db';

const chartConfig = {
  revenue: {
    label: 'Revenue',
    color: 'hsl(var(--chart-1))',
  },
} satisfies ChartConfig;

const getStatusVariant = (status: Order['status']) => {
  switch (status) {
    case 'Delivered':
      return 'default';
    case 'Shipped':
    case 'Out for Delivery':
      return 'secondary';
    case 'Pending':
      return 'outline';
    case 'Cancelled':
      return 'destructive';
    default:
      return 'default';
  }
};

function AdminDashboardSkeleton() {
  return (
    <div>
      <CardHeader>
        <CardTitle className="text-2xl font-headline">Admin Dashboard</CardTitle>
        <CardDescription>
          An overview of your platform's performance.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <IndianRupee className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-32" />
              <Skeleton className="h-4 w-40 mt-1" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-4 w-32 mt-1" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Products</CardTitle>
              <Sprout className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-4 w-24 mt-1" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Jobs</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-4 w-24 mt-1" />
            </CardContent>
          </Card>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle>Sales Overview</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
              <Skeleton className="h-[350px] w-full" />
            </CardContent>
          </Card>
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>
                The 5 most recent orders placed.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Skeleton className="h-[350px] w-full" />
            </CardContent>
          </Card>
        </div>
      </CardContent>
    </div>
  );
}

export default function AdminDashboardPage() {
  const { user, isUserLoading } = useUser();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [todaysOrders, setTodaysOrders] = useState(0);
  const [todaysJobs, setTodaysJobs] = useState(0);
  const [todaysApplications, setTodaysApplications] = useState(0);
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [areOrdersLoading, setAreOrdersLoading] = useState(true);
  const [areProductsLoading, setAreProductsLoading] = useState(true);
  const [areJobsLoading, setAreJobsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    
    const fetchUserProfile = async () => {
      try {
        const profile = await getUserProfile(user.id);
        setUserProfile(profile);
      } catch (error) {
        console.error('Error fetching user profile:', error);
      } finally {
        setIsProfileLoading(false);
      }
    };
    
    fetchUserProfile();
  }, [user]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from('orders')
          .select('*')
          .order('order_date', { ascending: false });
        if (error) throw error;
        setOrders(data || []);
      } catch (error) {
        console.error('Error fetching orders:', error);
      } finally {
        setAreOrdersLoading(false);
      }
    };
    
    fetchOrders();
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from('products')
          .select('*');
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

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from('jobs')
          .select('*');
        if (error) throw error;
        setJobs(data || []);
      } catch (error) {
        console.error('Error fetching jobs:', error);
      } finally {
        setAreJobsLoading(false);
      }
    };
    
    fetchJobs();
  }, []);

  useEffect(() => {
    const fetchTodaysStats = async () => {
      try {
        const [ordersCount, jobsCount, appsCount] = await Promise.all([
          getTodaysOrders(),
          getTodaysJobs(),
          getTodaysApplications(),
        ]);
        setTodaysOrders(ordersCount);
        setTodaysJobs(jobsCount);
        setTodaysApplications(appsCount);
      } catch (error) {
        console.error('Error fetching today stats:', error);
      }
    };
    
    fetchTodaysStats();
  }, []);

  const { totalRevenue, totalSales, salesByMonth } = useMemo(() => {
    if (!orders) return { totalRevenue: 0, totalSales: 0, salesByMonth: [] };
    const deliveredOrders = orders.filter(o => o.status === 'Delivered');

    const revenue = deliveredOrders.reduce((sum, order) => sum + order.total, 0);

    const monthlySales = deliveredOrders.reduce((acc, order) => {
        const month = new Date(order.orderDate).toLocaleString('default', { month: 'short' });
        acc[month] = (acc[month] || 0) + order.total;
        return acc;
    }, {} as Record<string, number>);

    const chartData = Object.entries(monthlySales).map(([month, revenue]) => ({
        month,
        revenue,
    })).reverse();


    return {
      totalRevenue: revenue,
      totalSales: deliveredOrders.length,
      salesByMonth: chartData,
    };
  }, [orders]);
  
  const recentOrders = useMemo(() => orders?.slice(0, 5) || [], [orders]);


  const isLoading =
    isUserLoading || isProfileLoading || areOrdersLoading || areProductsLoading || areJobsLoading;
  const isAdmin = userProfile?.isAdmin === true;

  if (!isAdmin && !isLoading) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-semibold">Access Denied</h2>
        <p className="mt-2 text-muted-foreground">
          You do not have permission to view this page.
        </p>
        <Button asChild className="mt-6">
          <Link href="/profile">Go to Dashboard</Link>
        </Button>
      </div>
    );
  }

  if (isLoading) {
    return <AdminDashboardSkeleton />;
  }

  return (
    <div>
      <CardHeader>
        <CardTitle className="text-2xl font-headline">Admin Dashboard</CardTitle>
        <CardDescription>
          A live overview of your platform's performance.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
              <IndianRupee className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{totalRevenue.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">From delivered orders</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Successful Sales</CardTitle>
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">+{totalSales}</div>
               <p className="text-xs text-muted-foreground">Delivered orders</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Products</CardTitle>
              <Sprout className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{products?.length || 0}</div>
               <p className="text-xs text-muted-foreground">Currently listed</p>
            </CardContent>
          </Card>
           <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Jobs</CardTitle>
              <Briefcase className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{jobs?.length || 0}</div>
               <p className="text-xs text-muted-foreground">Currently posted</p>
            </CardContent>
          </Card>
        </div>
        
        {/* Today's Activity Section */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Today's Activity</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Orders Today</CardTitle>
                <ShoppingCart className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">{todaysOrders}</div>
                <p className="text-xs text-muted-foreground">Orders placed today</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Jobs Posted Today</CardTitle>
                <Briefcase className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">{todaysJobs}</div>
                <p className="text-xs text-muted-foreground">New job postings</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Applications Today</CardTitle>
                <Sprout className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-purple-600">{todaysApplications}</div>
                <p className="text-xs text-muted-foreground">Job applications submitted</p>
              </CardContent>
            </Card>
          </div>
        </div>
        
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
          <Card className="lg:col-span-4">
            <CardHeader>
              <CardTitle>Sales Overview</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
              <ChartContainer config={chartConfig} className="h-[350px] w-full">
                <BarChart accessibilityLayer data={salesByMonth}>
                  <CartesianGrid vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    tickFormatter={(value) => value.slice(0, 3)}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator="dot" />}
                  />
                  <Bar dataKey="revenue" fill="var(--color-revenue)" radius={4} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
          <Card className="lg:col-span-3">
            <CardHeader>
              <CardTitle>Recent Orders</CardTitle>
              <CardDescription>
                The 5 most recently placed orders.
              </CardDescription>
            </CardHeader>
            <CardContent>
               <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {recentOrders.map(order => (
                        <TableRow key={order.id}>
                            <TableCell>
                                <Link href={`/profile/admin/orders/${order.id}/invoice`} className="font-medium text-primary hover:underline">
                                    #{order.id.substring(0, 8)}
                                </Link>
                                <div className="text-xs text-muted-foreground">{new Date(order.orderDate).toLocaleDateString()}</div>
                            </TableCell>
                            <TableCell>
                                <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
                            </TableCell>
                            <TableCell className="text-right font-medium">₹{order.total.toFixed(2)}</TableCell>
                        </TableRow>
                    ))}
                     {recentOrders.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={3} className="h-24 text-center">No orders yet.</TableCell>
                        </TableRow>
                     )}
                </TableBody>
               </Table>
            </CardContent>
          </Card>
        </div>
      </CardContent>
    </div>
  );
}
