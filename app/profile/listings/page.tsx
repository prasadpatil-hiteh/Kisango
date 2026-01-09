'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useUser } from '@/lib/supabase/use-user';
import type { Job, Land, Product } from '@/lib/types';
import { getSupabaseClient } from '@/lib/supabase/client';
import Link from 'next/link';
import {
  Briefcase,
  Edit,
  Handshake,
  MapPin,
  Package,
  Plus,
  Sprout,
  Star,
  Trash2,
  Users,
  CircleHelp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from '@/components/ui/badge';

const ProductListingCard = ({ product }: { product: Product }) => {
  const imageUrl = product.imageUrl || '/placeholder.jpg';
  const { toast } = useToast();

  const handleDelete = async () => {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('products').delete().eq('id', product.id);
    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete product",
      });
      return;
    }
    toast({
      title: "Product Deleted",
      description: `${product.name} has been removed from the market.`,
    });
  }

  return (
    <Card className="flex flex-col h-full overflow-hidden">
      <Image
        src={imageUrl}
        alt={product.name}
        width={300}
        height={200}
        className="w-full h-40 object-cover"
      />
      <CardHeader className="p-4">
        <CardTitle className="text-lg">{product.name}</CardTitle>
        <CardDescription>{product.category}</CardDescription>
      </CardHeader>
      <CardContent className="p-4 flex-grow">
        <div className="text-lg font-bold text-primary">
          ₹{product.price}
          <span className="text-sm font-normal text-muted-foreground">
            /{product.unit}
          </span>
        </div>
        <p className="text-sm text-muted-foreground mt-1">
          {product.quantity} {product.unit} available
        </p>
      </CardContent>
      <CardFooter className="p-4 flex gap-2">
        <Button variant="outline" size="icon" asChild>
          <Link href={`/profile/listings/edit/product/${product.id}`}>
            <Edit className="h-4 w-4" />
          </Link>
        </Button>
         <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="icon"><Trash2 className="h-4 w-4" /></Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your product
                listing from our servers.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete}>Continue</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardFooter>
    </Card>
  );
};

const JobListingCard = ({ job }: { job: Job }) => {
  const { toast } = useToast();

  const handleDelete = async () => {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('jobs').delete().eq('id', job.id);
    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete job",
      });
      return;
    }
    toast({
      title: "Job Deleted",
      description: `The job listing for "${job.title}" has been removed.`,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{job.title}</CardTitle>
        <CardDescription>{job.type}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center text-muted-foreground text-sm">
          <MapPin className="h-4 w-4 mr-2" />
          <span>{job.location}</span>
        </div>
        <div className="flex items-center text-muted-foreground text-sm">
          <Briefcase className="h-4 w-4 mr-2" />
          <span>Salary: {job.salary}</span>
        </div>
      </CardContent>
      <CardFooter className="flex gap-2">
        <Button variant="secondary" asChild>
          <Link href={`/profile/listings/job/${job.id}/applicants`}>
            <Users className="h-4 w-4 mr-2"/> View Applicants
          </Link>
        </Button>
        <Button variant="outline" asChild>
            <Link href={`/profile/listings/edit/job/${job.id}`}>
                 <Edit className="h-4 w-4 mr-2"/> Edit
            </Link>
        </Button>
         <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive">Delete</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your job
                listing.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete}>Continue</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardFooter>
    </Card>
  );
};

const LandApplicationCard = ({ land }: { land: Land }) => {
  const imageUrl = land.imageUrl || '/placeholder.jpg';
  const { toast } = useToast();
  
  const handleDelete = async () => {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from('land_leases').delete().eq('id', land.id);
    if (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to delete land listing",
      });
      return;
    }
    toast({
      title: "Land Listing Deleted",
      description: `The listing for "${land.title}" has been removed.`,
    });
  };

  return (
    <Card className="flex flex-col h-full overflow-hidden">
      <Image
        src={imageUrl}
        alt={land.title}
        width={400}
        height={250}
        className="w-full h-40 object-cover"
      />
      <CardHeader className="p-4">
        <CardTitle className="text-lg">{land.title}</CardTitle>
         <div className="flex items-center text-muted-foreground text-sm pt-1">
          <MapPin className="h-4 w-4 mr-2" />
          <span>{land.location}</span>
        </div>
      </CardHeader>
      <CardContent className="p-4 flex-grow space-y-1">
        <p className="text-sm">
          <span className="font-semibold">Area:</span> {land.area}
        </p>
        <p className="text-sm">
          <span className="font-semibold">Asking Price:</span> {land.price}
        </p>
      </CardContent>
      <CardFooter className="p-4 flex gap-2">
        <Button variant="outline" size="icon" asChild>
            <Link href={`/profile/listings/edit/land/${land.id}`}>
                <Edit className="h-4 w-4" />
            </Link>
        </Button>
         <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="icon"><Trash2 className="h-4 w-4" /></Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete your land
                lease listing.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete}>Continue</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardFooter>
    </Card>
  );
};

const EmptyState = ({
  icon: Icon,
  title,
  description,
  buttonText,
  buttonLink,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
  buttonText: string;
  buttonLink: string;
}) => (
  <div className="text-center py-16 rounded-lg border-2 border-dashed">
    <Icon className="mx-auto h-12 w-12 text-muted-foreground" />
    <h3 className="mt-4 text-lg font-medium">{title}</h3>
    <p className="mt-2 text-sm text-muted-foreground">{description}</p>
    <Button asChild className="mt-6">
      <Link href={buttonLink}>
        <Plus className="mr-2 h-4 w-4" />
        {buttonText}
      </Link>
    </Button>
  </div>
);

export default function MyListingsPage() {
  const { user, isUserLoading } = useUser();
  const [products, setProducts] = useState<Product[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [lands, setLands] = useState<Land[]>([]);
  const [areProductsLoading, setAreProductsLoading] = useState(true);
  const [areJobsLoading, setAreJobsLoading] = useState(true);
  const [areLandsLoading, setAreLandsLoading] = useState(true);

  useEffect(() => {
    const fetchListings = async () => {
      if (!user) {
        setAreProductsLoading(false);
        setAreJobsLoading(false);
        setAreLandsLoading(false);
        return;
      }

      try {
        const supabase = getSupabaseClient();
        const [productsRes, jobsRes, landsRes] = await Promise.all([
          supabase.from('products').select('*').eq('seller_id', user.id),
          supabase.from('jobs').select('*').eq('employer_id', user.id),
          supabase.from('land_leases').select('*').eq('landowner_id', user.id),
        ]);

        if (productsRes.data) setProducts(productsRes.data as Product[]);
        if (jobsRes.data) setJobs(jobsRes.data as Job[]);
        if (landsRes.data) setLands(landsRes.data as Land[]);
      } catch (error) {
        console.error('Error fetching listings:', error);
      } finally {
        setAreProductsLoading(false);
        setAreJobsLoading(false);
        setAreLandsLoading(false);
      }
    };

    fetchListings();
  }, [user]);

  if (isUserLoading) {
    return (
      <div>
        <CardHeader>
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-80 mt-2" />
        </CardHeader>
        <CardContent>
            <Skeleton className="h-10 w-full mb-4" />
            <Skeleton className="h-64 w-full" />
        </CardContent>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold font-headline">Please Log In</h1>
        <p className="text-muted-foreground mt-4">
          You need to be logged in to view your listings.
        </p>
        <Button asChild className="mt-8">
          <Link href="/login">Log In</Link>
        </Button>
      </div>
    );
  }

  return (
    <div>
      <CardHeader>
        <CardTitle className="text-2xl font-headline">My Listings</CardTitle>
        <CardDescription>
          Manage your products, job postings, and land lease applications.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="products" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="products">
                <Package className="mr-2 h-4 w-4" /> Products ({products.length})
            </TabsTrigger>
            <TabsTrigger value="jobs">
                <Briefcase className="mr-2 h-4 w-4" /> Jobs ({jobs.length})
            </TabsTrigger>
            <TabsTrigger value="land">
                <Handshake className="mr-2 h-4 w-4" /> Land ({lands.length})
            </TabsTrigger>
            </TabsList>
            <TabsContent value="products" className="mt-6">
            {areProductsLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    <Skeleton className="h-72 w-full" />
                    <Skeleton className="h-72 w-full" />
                    <Skeleton className="h-72 w-full" />
                </div>
            ) : products && products.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
                {products.map((p) => (
                    <ProductListingCard key={p.id} product={p} />
                ))}
                </div>
            ) : (
                <EmptyState
                icon={Sprout}
                title="You haven't listed any products."
                description="Start selling your produce to thousands of buyers."
                buttonText="List a Product"
                buttonLink="/sell"
                />
            )}
            </TabsContent>
            <TabsContent value="jobs" className="mt-6">
            {areJobsLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-48 w-full" />
                </div>
            ) : jobs && jobs.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {jobs.map((j) => (
                    <JobListingCard key={j.id} job={j} />
                ))}
                </div>
            ) : (
                <EmptyState
                icon={Briefcase}
                title="You haven't posted any jobs."
                description="Find the right talent for your agricultural needs."
                buttonText="Post a Job"
                buttonLink="/sell"
                />
            )}
            </TabsContent>
            <TabsContent value="land" className="mt-6">
            {areLandsLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    <Skeleton className="h-72 w-full" />
                    <Skeleton className="h-72 w-full" />
                    <Skeleton className="h-72 w-full" />
                </div>
            ) : lands && lands.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {lands.map((l) => (
                    <LandApplicationCard key={l.id} land={l} />
                ))}
                </div>
            ) : (
                <EmptyState
                icon={CircleHelp}
                title="You have no active land lease applications."
                description="Submit your land for consideration by our team."
                buttonText="Lease Your Land"
                buttonLink="/land/apply"
                />
            )}
            </TabsContent>
        </Tabs>
      </CardContent>
    </div>
  );
}
