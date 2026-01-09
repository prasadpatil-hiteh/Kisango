"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";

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
import { useUser } from "@/lib/supabase/use-user";
import { upsertKyc } from "@/lib/supabase/db";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileUpload } from "@/components/ui/file-upload";

const kycSchema = z.object({
  documentType: z.string().min(1, "Please select a document type"),
  documentNumber: z.string().min(5, "Document number is required."),
  documentFile: z.any().refine(file => file, "Document upload is required."),
  photoFile: z.any().refine(file => file, "Photo upload is required."),
});

export default function KycPage() {
  const { toast } = useToast();
  const { user } = useUser();
  const router = useRouter();

  const form = useForm<z.infer<typeof kycSchema>>({
    resolver: zodResolver(kycSchema),
    defaultValues: { documentType: "Aadhar", documentNumber: "" },
  });

  async function onSubmit(values: z.infer<typeof kycSchema>) {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Authentication Error",
        description: "You must be logged in to submit KYC.",
      });
      return;
    }

    const newKycSubmission = {
      documentType: values.documentType,
      documentNumber: values.documentNumber,
      status: "pending",
      submissionDate: new Date().toISOString(),
      documentFileName: values.documentFile.name,
      photoFileName: values.photoFile.name,
    };

    try {
      await upsertKyc(user.id, newKycSubmission);
      toast({
        title: "KYC Submitted Successfully!",
        description: "Your documents are under review. We will notify you shortly.",
      });
      router.push('/profile');
    } catch (err) {
      console.error("KYC submission failed", err);
      toast({ variant: "destructive", title: "Submission Failed", description: "Could not submit KYC. Please try again." });
    }
  }
  
    if (!user) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card className="max-w-3xl mx-auto text-center">
          <CardHeader>
            <CardTitle className="font-headline text-2xl">Please Log In</CardTitle>
            <CardDescription>
              You need to be logged in to access the KYC verification page.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/login">Log In</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <Card className="max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">KYC Verification</CardTitle>
          <CardDescription>
            Please provide your details for verification. This helps us build a trusted community.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <FormField control={form.control} name="documentType" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Document Type</FormLabel>
                    <FormControl>
                        <select {...field} className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                            <option value="Aadhar">Aadhar Card</option>
                            <option value="PAN">PAN Card</option>
                        </select>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="documentNumber" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Document Number</FormLabel>
                    <FormControl><Input placeholder="Enter document number" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <FormField control={form.control} name="documentFile" render={({ field }) => (
                    <FormItem>
                        <FileUpload 
                            label="Upload Government ID" 
                            onFileSelect={(file) => field.onChange(file)} 
                        />
                        <FormMessage />
                    </FormItem>
                )} />
                 <FormField control={form.control} name="photoFile" render={({ field }) => (
                    <FormItem>
                        <FileUpload 
                            label="Upload Selfie Photo"
                            onFileSelect={(file) => field.onChange(file)} 
                        />
                        <FormMessage />
                    </FormItem>
                )} />
              </div>

              <Button type="submit" className="w-full" size="lg">Submit for Verification</Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
