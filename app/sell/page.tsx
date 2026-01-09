"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { insertRow } from '@/lib/supabase/db';
import { v4 as uuidv4 } from 'uuid';
import { useState } from "react";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useUser } from "@/lib/supabase/use-user";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { generateProductImage } from "@/ai/flows/generate-product-image-flow";
import { Loader2, UploadCloud, Wand2, Info, AlertTriangle } from "lucide-react";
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


const produceSchema = z.object({
  name: z.string().min(2, "Product name must be at least 2 characters."),
  category: z.string().min(1, "Please select a category."),
  price: z.coerce.number().positive("Price must be a positive number."),
  unit: z.string().min(1, "Please specify the unit (e.g., kg, dozen)."),
  quantity: z.coerce.number().int().positive("Quantity must be a positive number."),
  description: z.string().optional(),
  imageUrl: z.string().optional(),
});

const jobSchema = z.object({
  title: z.string().min(3, "Job title is required."),
  type: z.enum(["Full-time", "Part-time", "Contract"]),
  crop: z.string().optional(),
  duration: z.string().min(2, "Please specify the work duration."),
  location: z.string().min(2, "Location is required."),
  salary: z.string().min(3, "Salary information is required."),
  workersNeeded: z.coerce.number().int().positive("Please enter a valid number of workers."),
  description: z.string().min(10, "Description must be at least 10 characters."),
  imageUrl: z.string().optional(),
});

function dataUriToBlob(dataUri: string): Blob {
    const [header, base64] = dataUri.split(',');
    const mime = header.match(/:(.*?);/)?.[1];
    const byteString = atob(base64);
    const arrayBuffer = new ArrayBuffer(byteString.length);
    const intArray = new Uint8Array(arrayBuffer);
    for (let i = 0; i < byteString.length; i++) {
        intArray[i] = byteString.charCodeAt(i);
    }
    return new Blob([arrayBuffer], { type: mime });
}


function SellProduceForm() {
  const { toast } = useToast();
  const { user } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);


  const form = useForm<z.infer<typeof produceSchema>>({
    resolver: zodResolver(produceSchema),
    defaultValues: { name: "", price: 0, quantity: 1, unit: "", category: "", description: "" },
  });

  const handleGenerateImage = async () => {
    const name = form.getValues("name");
    if (!name) {
        toast({ variant: "destructive", title: "Product Name Required", description: "Please enter a product name to generate an image." });
        return;
    }
    setIsGenerating(true);
    try {
        const description = form.getValues("description");
        const result = await generateProductImage({ name, description });
        if (result.imageUrl) {
            form.setValue("imageUrl", result.imageUrl);
            setImagePreview(result.imageUrl);
            toast({ title: "Image Generated", description: "The AI-generated image is now ready for your listing." });
        }
    } catch (error) {
        toast({ variant: "destructive", title: "Image Generation Failed", description: "Could not generate an image. Please try again." });
    } finally {
        setIsGenerating(false);
    }
  }

  async function onSubmit(values: z.infer<typeof produceSchema>) {
    if (!user) {
        toast({ variant: "destructive", title: "Authentication Error", description: "You must be logged in to sell produce." });
        return;
    }
    setIsSubmitting(true);

    try {
        let imageUrl = values.imageUrl;
        let imageId = 'user-uploaded';

        if (!imageUrl) {
            toast({
                variant: 'destructive',
                title: 'Image is required',
                description: 'Please upload or generate an image for your product.',
            });
            setIsSubmitting(false);
            return;
        }

        const newProduct = {
            ...values,
            id: uuidv4(),
            sellerId: user.id,
            seller: (user.user_metadata as any)?.full_name || (user.user_metadata as any)?.name || user.email || 'Anonymous',
            email: user.email,
            rating: Math.round((Math.random() * 1.5 + 3.5) * 10) / 10,
            reviews: Math.floor(Math.random() * 100),
            imageUrl,
            imageId,
        };

        await insertRow('products', newProduct);
        
        toast({ title: "Produce Listed!", description: "Your produce is now available on the market." });
        form.reset();
        setImagePreview(null);

    } catch (error) {
         toast({
            variant: "destructive",
            title: "Something went wrong",
            description: "Could not list your product. Please try again.",
        });
        console.error("Submission error:", error);
    } finally {
        setIsSubmitting(false);
    }

  }
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        const reader = new FileReader();
        reader.onloadend = () => {
            const dataUrl = reader.result as string;
            setImagePreview(dataUrl);
            form.setValue('imageUrl', dataUrl);
        };
        reader.readAsDataURL(file);
    }
  }


  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="imageUrl"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Product Image</FormLabel>
               <div className="relative w-full h-48 border-2 border-dashed border-muted-foreground/50 rounded-lg flex items-center justify-center text-center hover:border-primary transition-colors bg-card">
                  {imagePreview ? (
                    <Image src={imagePreview} alt="Product preview" fill className="object-contain rounded-lg p-2" />
                  ) : (
                    <div className="flex flex-col items-center">
                        <UploadCloud className="mx-auto h-10 w-10 text-muted-foreground" />
                        <p className="mt-2 text-sm text-muted-foreground">Click or drag file to upload</p>
                    </div>
                  )}
                  <Input
                    type="file"
                    accept="image/*"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={handleFileChange}
                    disabled={isGenerating}
                  />
                </div>
                <div className="flex justify-end">
                    <Button type="button" variant="outline" size="sm" onClick={handleGenerateImage} disabled={isGenerating}>
                        {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                        {isGenerating ? 'Generating...' : 'Generate with AI'}
                    </Button>
                </div>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField control={form.control} name="name" render={({ field }) => (
            <FormItem>
              <FormLabel>Product Name</FormLabel>
              <FormControl><Input placeholder="e.g., Fresh Tomatoes" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )} />
          <FormField control={form.control} name="category" render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl><SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger></FormControl>
                <SelectContent>
                  <SelectItem value="Vegetables">Vegetables</SelectItem>
                  <SelectItem value="Fruits">Fruits</SelectItem>
                  <SelectItem value="Grains">Grains</SelectItem>
                  <SelectItem value="Dairy">Dairy</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )} />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField control={form.control} name="price" render={({ field }) => (
                <FormItem>
                <FormLabel>Price (per unit)</FormLabel>
                <FormControl><Input type="number" placeholder="e.g., 40" {...field} /></FormControl>
                <FormMessage />
                </FormItem>
            )} />
            <FormField control={form.control} name="unit" render={({ field }) => (
                <FormItem>
                <FormLabel>Unit</FormLabel>
                <FormControl><Input placeholder="e.g., kg, dozen" {...field} /></FormControl>
                <FormMessage />
                </FormItem>
            )} />
             <FormField control={form.control} name="quantity" render={({ field }) => (
                <FormItem>
                <FormLabel>Available Quantity</FormLabel>
                <FormControl><Input type="number" placeholder="e.g., 100" {...field} /></FormControl>
                <FormMessage />
                </FormItem>
            )} />
        </div>
        <FormField control={form.control} name="description" render={({ field }) => (
            <FormItem>
            <FormLabel>Description (Optional)</FormLabel>
            <FormControl><Textarea placeholder="Describe your product, its quality, and origin." {...field} /></FormControl>
            <FormMessage />
            </FormItem>
        )} />
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isSubmitting ? 'Listing Product...' : 'List Produce'}
        </Button>
      </form>
    </Form>
  );
}

function PostJobForm() {
    const { toast } = useToast();
    const { user } = useUser();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [imagePreview, setImagePreview] = useState<string | null>(null);

    const form = useForm<z.infer<typeof jobSchema>>({
      resolver: zodResolver(jobSchema),
      defaultValues: {
        title: "",
        location: "",
        salary: "",
        description: "",
        type: "Full-time",
        crop: "",
        duration: "",
        workersNeeded: 1,
        imageUrl: "",
      },
    });

    const handleGenerateImage = async () => {
        const name = form.getValues("title");
        if (!name) {
            toast({ variant: "destructive", title: "Job Title Required", description: "Please enter a job title to generate an image." });
            return;
        }
        setIsGenerating(true);
        try {
            const description = form.getValues("description");
            const result = await generateProductImage({ name, description });
            if (result.imageUrl) {
                form.setValue("imageUrl", result.imageUrl);
                setImagePreview(result.imageUrl);
                toast({ title: "Image Generated", description: "An image has been generated for your job listing." });
            }
        } catch (error) {
            toast({ variant: "destructive", title: "Image Generation Failed", description: "Could not generate an image. Please try again." });
        } finally {
            setIsGenerating(false);
        }
    }
  
    const handleFinalSubmit = async () => {
        const values = form.getValues();
        if (!user) {
            toast({
                variant: "destructive",
                title: "Authentication Error",
                description: "You must be logged in to post a job.",
            });
            return;
        }

        setIsSubmitting(true);
        try {
            const newJob = {
                ...values,
                id: uuidv4(),
                employerId: user.id,
                email: user.email,
            };

            await insertRow('jobs', newJob);

            toast({ title: "Job Posted!", description: "Your job listing is now live." });
            form.reset();
            setImagePreview(null);
        } catch (err) {
            console.error("Posting job failed", err);
            toast({ variant: "destructive", title: "Post Failed", description: "Could not post the job. Please try again." });
        } finally {
            setIsSubmitting(false);
        }
    }
  
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const dataUrl = reader.result as string;
                setImagePreview(dataUrl);
                form.setValue('imageUrl', dataUrl);
            };
            reader.readAsDataURL(file);
        }
    }
  
    return (
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleFinalSubmit)} className="space-y-6">
           <FormField
            control={form.control}
            name="imageUrl"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Job Image (Optional)</FormLabel>
                <FormDescription>Add an image to make your job post stand out (e.g., a photo of the crop).</FormDescription>
                <div className="relative w-full h-48 border-2 border-dashed border-muted-foreground/50 rounded-lg flex items-center justify-center text-center hover:border-primary transition-colors bg-card">
                    {imagePreview ? (
                        <Image src={imagePreview} alt="Job preview" fill className="object-contain rounded-lg p-2" />
                    ) : (
                        <div className="flex flex-col items-center">
                            <UploadCloud className="mx-auto h-10 w-10 text-muted-foreground" />
                            <p className="mt-2 text-sm text-muted-foreground">Click or drag file to upload</p>
                        </div>
                    )}
                    <Input
                        type="file"
                        accept="image/*"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        onChange={handleFileChange}
                        disabled={isGenerating}
                    />
                    </div>
                    <div className="flex justify-end">
                        <Button type="button" variant="outline" size="sm" onClick={handleGenerateImage} disabled={isGenerating}>
                            {isGenerating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                            {isGenerating ? 'Generating...' : 'Generate with AI'}
                        </Button>
                    </div>
                <FormMessage />
                </FormItem>
            )}
            />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField control={form.control} name="title" render={({ field }) => (
              <FormItem><FormLabel>Job Title</FormLabel><FormControl><Input placeholder="e.g., Farm Manager" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="type" render={({ field }) => (
              <FormItem>
                <FormLabel>Job Type</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl><SelectTrigger><SelectValue placeholder="Select job type" /></SelectTrigger></FormControl>
                  <SelectContent>
                    <SelectItem value="Full-time">Full-time</SelectItem>
                    <SelectItem value="Part-time">Part-time</SelectItem>
                    <SelectItem value="Contract">Contract</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormField control={form.control} name="crop" render={({ field }) => (
              <FormItem><FormLabel>Crop (Optional)</FormLabel><FormControl><Input placeholder="e.g., Sugarcane, Cotton" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="duration" render={({ field }) => (
              <FormItem><FormLabel>Work Duration / Date</FormLabel><FormControl><Input placeholder="e.g., 2 days, March 15th" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <FormField control={form.control} name="location" render={({ field }) => (
              <FormItem className="md:col-span-2"><FormLabel>Location</FormLabel><FormControl><Input placeholder="e.g., Nashik, Maharashtra" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
            <FormField control={form.control} name="workersNeeded" render={({ field }) => (
              <FormItem><FormLabel>Workers Needed</FormLabel><FormControl><Input type="number" placeholder="e.g., 10" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
          </div>
           <FormField control={form.control} name="salary" render={({ field }) => (
              <FormItem><FormLabel>Salary / Wage</FormLabel><FormControl><Input placeholder="e.g., ₹15,000/month or ₹500/day" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
          <FormField control={form.control} name="description" render={({ field }) => (
            <FormItem><FormLabel>Job Description</FormLabel><FormControl><Textarea placeholder="Describe the responsibilities and requirements." {...field} /></FormControl><FormMessage /></FormItem>
          )} />
           
          <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button type="button" disabled={isSubmitting}>
                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {isSubmitting ? 'Posting Job...' : 'Post Job'}
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                        <AlertTriangle className="text-amber-500" />
                        Please Confirm
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        Please review and agree to the following terms before posting your job:
                        <ul className="list-disc pl-5 mt-2 space-y-1 text-sm text-foreground/80">
                            <li>A platform fee (₹40 - ₹100) will be applied upon job confirmation.</li>
                            <li>Cancellations by a Farmer or Worker within 12 hours of the job start time may incur a penalty fee of up to ₹100.</li>
                            <li>You are responsible for providing a safe working environment as per the Farmer Agreement.</li>
                        </ul>
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleFinalSubmit}>Agree & Continue</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
        </form>
      </Form>
    );
}

const AuthGuard = ({ children }: { children: React.ReactNode }) => {
    const { user, isUserLoading } = useUser();

    if (isUserLoading) {
        return (
             <Card>
                <CardContent className="p-6 space-y-4">
                    <Skeleton className="h-8 w-1/4" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-1/3" />
                </CardContent>
            </Card>
        );
    }

    if (!user) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Please Log In</CardTitle>
                    <CardDescription>You need to be logged in to list items on the marketplace.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button asChild>
                        <Link href="/login">Log In</Link>
                    </Button>
                </CardContent>
            </Card>
        );
    }

    return <>{children}</>;
}


export default function SellPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold font-headline">Create a Listing</h1>
        <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
          Reach a wider audience. List your produce or post job openings.
        </p>
      </div>
      <Tabs defaultValue="produce" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="produce">Sell Produce</TabsTrigger>
          <TabsTrigger value="job">Post a Job</TabsTrigger>
        </TabsList>
        <Card className="mt-4">
            <CardContent className="p-6">
                <TabsContent value="produce">
                    <AuthGuard>
                      <SellProduceForm />
                    </AuthGuard>
                </TabsContent>
                <TabsContent value="job">
                    <AuthGuard>
                        <PostJobForm />
                    </AuthGuard>
                </TabsContent>
            </CardContent>
        </Card>
      </Tabs>
    </div>
  );
}
