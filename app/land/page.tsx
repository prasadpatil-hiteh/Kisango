'use client';

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowRight, CheckCircle, MapPin, DollarSign } from "lucide-react";
import { lands as allLands } from "@/lib/data";
import { placeholderImages } from "@/lib/placeholder-images";

const sampleListings = allLands.slice(0, 3);

const processSteps = [
    { title: "Submit Application", description: "Fill out a simple form with your land details in under 5 minutes." },
    { title: "Verification Call", description: "Our team will contact you to verify the details you provided." },
    { title: "Site Visit & Agreement", description: "We schedule a site visit and finalize the lease agreement with you." },
    { title: "Receive Payments", description: "Get timely lease payments directly in your bank account." }
];

const whyPartnerItems = [
    {
        title: "Guaranteed Income",
        description: "Receive consistent, on-time payments for your land lease without the hassle of finding tenants.",
        imageId: "wallet-icon"
    },
    {
        title: "Sustainable Farming",
        description: "We practice and promote sustainable agricultural techniques that preserve and enrich your soil.",
        imageId: "hero-1"
    },
    {
        title: "Professional Management",
        description: "Your land is managed by agricultural experts, ensuring it remains productive and well-maintained.",
        imageId: "job-1"
    }
];

export default function LandLeasePage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <section className="text-center">
        <h1 className="text-4xl md:text-5xl font-bold font-headline">Lease Your Land to Kisango</h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-3xl mx-auto">
          Partner with us to unlock your land's potential. We offer fair, reliable lease agreements for farmers and landowners across India.
        </p>
        <Button asChild size="lg" className="mt-8">
          <Link href="/land/apply">Apply to Lease Your Land <ArrowRight className="ml-2 h-5 w-5" /></Link>
        </Button>
      </section>

      <section className="mt-16">
        <div className="text-center mb-10">
            <h2 className="text-3xl font-bold font-headline">Why Partner with Kisango?</h2>
            <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">A trusted partnership for your valuable asset.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
           {whyPartnerItems.map(item => {
               const image = placeholderImages.find(p => p.id === item.imageId);
               return (
                <Card key={item.title} className="relative text-primary-foreground overflow-hidden group">
                    <Image
                        src={image?.imageUrl || '/placeholder.jpg'}
                        alt={item.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/50 group-hover:bg-black/60 transition-colors" />
                    <div className="relative flex flex-col h-full p-6">
                        <CardHeader className="p-0">
                            <CardTitle className="text-2xl">{item.title}</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0 mt-4 flex-grow">
                            <p className="text-primary-foreground/80">{item.description}</p>
                        </CardContent>
                    </div>
                </Card>
               )
           })}
        </div>
      </section>

      <section className="mt-16">
        <div className="text-center mb-10">
            <h2 className="text-3xl font-bold font-headline">Our Simple Process</h2>
        </div>
        <div className="relative grid grid-cols-1 md:grid-cols-4 gap-8">
             <div className="absolute top-8 left-0 w-full h-0.5 bg-border hidden md:block" />
             {processSteps.map((step, index) => (
                <div key={step.title} className="relative flex flex-col items-center text-center">
                    <div className="z-10 h-16 w-16 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-2xl font-bold border-4 border-background">{index + 1}</div>
                    <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{step.description}</p>
                </div>
             ))}
        </div>
      </section>


      <section className="mt-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold font-headline">Types of Land We Lease</h2>
          <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
            We partner with landowners of all types. Here are a few examples.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sampleListings.map(land => (
            <Card key={land.id} className="overflow-hidden bg-card/50">
                <Image
                    src={land.imageUrl!}
                    alt={land.title}
                    width={400}
                    height={250}
                    className="w-full h-52 object-cover"
                />
                <CardHeader>
                    <CardTitle>{land.title}</CardTitle>
                </CardHeader>
                 <CardContent className="space-y-3">
                    <div className="flex items-center text-muted-foreground"><MapPin className="h-4 w-4 mr-2" />{land.location}</div>
                    <div className="flex items-center text-muted-foreground"><CheckCircle className="h-4 w-4 mr-2" />{land.area}</div>
                    <div className="flex items-center text-muted-foreground"><DollarSign className="h-4 w-4 mr-2" />{land.price}</div>
                 </CardContent>
            </Card>
          ))}
        </div>
         <div className="text-center mt-12">
            <h3 className="text-xl font-semibold">Have a different type of land?</h3>
            <p className="text-muted-foreground mt-2">We are always looking for new opportunities. Apply today!</p>
            <Button asChild className="mt-4">
                <Link href="/land/apply">Apply Now</Link>
            </Button>
        </div>
      </section>
    </div>
  );
}
