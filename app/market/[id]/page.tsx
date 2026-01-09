'use client';

import Image from "next/image";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Star, ShoppingCart, ChevronLeft, Plus, Minus } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import { useUser } from "@/lib/supabase/use-user";
import { getSupabaseClient } from "@/lib/supabase/client";

import type { Product } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useCart } from "@/hooks/use-cart";
import { useState, useEffect } from "react";


const ProductCard = ({ product }: { product: Product }) => {
    const { toast } = useToast();
    const { addToCart } = useCart();
    const { user } = useUser();

    const handleAddToCart = () => {
        if (!user) {
            toast({
                variant: "destructive",
                title: "Please log in",
                description: "You need to be logged in to add items to your cart.",
            });
            return;
        }
        addToCart(product, 1);
        toast({
            title: "Added to cart",
            description: `${product.name} has been added to your cart.`,
        });
    };
    
    const imageUrl = product.imageUrl || "/placeholder.jpg";


    return (
        <Card className="flex flex-col h-full overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
            <CardContent className="p-0">
                <Link href={`/market/${product.id}`}>
                <Image
                    src={imageUrl}
                    alt={product.name}
                    width={300}
                    height={200}
                    className="w-full h-48 object-cover"
                />
                </Link>
            </CardContent>
            <div className="p-4 flex flex-col flex-grow">
                <h3 className="font-semibold text-lg leading-tight">{product.name}</h3>
                <p className="text-sm text-muted-foreground mt-1">by {product.seller}</p>
                <div className="flex items-center gap-1 mt-2 text-sm">
                <Star className="w-4 h-4 fill-accent text-accent" />
                <span>{product.rating.toFixed(1)}</span>
                <span className="text-muted-foreground">({product.reviews} reviews)</span>
                </div>
                <div className="mt-4 flex-grow" />
                <div className="flex items-end justify-between">
                <div className="text-xl font-bold text-primary">
                    ₹{product.price.toFixed(2)}<span className="text-sm font-normal text-muted-foreground">/{product.unit}</span>
                </div>
                <Button size="sm" aria-label={`Add ${product.name} to cart`} onClick={handleAddToCart}>
                    <Plus className="h-4 w-4 mr-1" /> Add
                </Button>
                </div>
            </div>
        </Card>
    );
};

function ProductDetailSkeleton() {
  return (
    <div className="container mx-auto px-4 py-8">
      <Skeleton className="h-9 w-40 mb-4" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        <div>
          <Card className="overflow-hidden">
            <Skeleton className="w-full aspect-[4/3]" />
          </Card>
        </div>
        <div className="space-y-4">
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-5 w-1/2" />
          <Separator className="my-6" />
          <Skeleton className="h-10 w-1/3" />
          <div className="space-y-2 pt-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
          <div className="mt-8 flex items-center gap-4">
            <Skeleton className="h-10 w-32" />
            <Skeleton className="h-12 flex-1" />
          </div>
        </div>
      </div>
    </div>
  );
}


export default function ProductDetailPage() {
  const params = useParams();
  const { id } = params;
  const { user } = useUser();
  const { toast } = useToast();
  const { addToCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [product, setProduct] = useState<Product | null>(null);
  const [isProductLoading, setIsProductLoading] = useState(true);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id || typeof id !== 'string') {
        setIsProductLoading(false);
        return;
      }

      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('id', id)
          .single();
        
        if (error) throw error;
        setProduct(data);
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setIsProductLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  useEffect(() => {
    const fetchRelatedProducts = async () => {
      if (!product) return;

      try {
        const supabase = getSupabaseClient();
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('category', product.category)
          .neq('id', product.id)
          .limit(4);
        
        if (error) throw error;
        setRelatedProducts(data || []);
      } catch (error) {
        console.error('Error fetching related products:', error);
      }
    };

    fetchRelatedProducts();
  }, [product]);

  const handleAddToCart = () => {
    if (!user) {
        toast({
            variant: "destructive",
            title: "Please log in",
            description: "You need to be logged in to add items to your cart.",
        });
        return;
    }
    if(product) {
        addToCart(product, quantity);
        toast({
            title: "Added to cart",
            description: `${quantity} ${product.name}(s) have been added to your cart.`,
        });
    }
  };

  const updateQuantity = (amount: number) => {
    setQuantity(prev => Math.max(1, prev + amount));
  }

  if (isProductLoading) {
    return <ProductDetailSkeleton />;
  }

  if (!product) {
    notFound();
  }
  
  const imageUrl = product.imageUrl || "/placeholder.jpg";


  return (
    <div className="container mx-auto px-4 py-8">
       <Button variant="ghost" asChild className="mb-4">
            <Link href="/market">
                <ChevronLeft className="h-4 w-4 mr-2" />
                Back to Market
            </Link>
       </Button>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
        <div>
          <Card className="overflow-hidden">
            <Image
              src={imageUrl}
              alt={product.name}
              width={600}
              height={400}
              className="w-full h-auto object-cover aspect-[4/3]"
            />
          </Card>
        </div>
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold font-headline">{product.name}</h1>
          <p className="text-muted-foreground mt-2 text-lg">by <Link href="#" className="text-primary hover:underline">{product.seller}</Link></p>
          
          <div className="flex items-center gap-2 mt-4">
            <div className="flex items-center">
                {[...Array(Math.floor(product.rating))].map((_, i) => <Star key={i} className="w-5 h-5 fill-accent text-accent" />)}
                {product.rating % 1 !== 0 && <Star className="w-5 h-5 fill-accent text-accent" style={{ clipPath: `inset(0 ${100 - (product.rating % 1) * 100}% 0 0)`}} />}
                {[...Array(5 - Math.ceil(product.rating))].map((_, i) => <Star key={i} className="w-5 h-5 text-muted-foreground/30" />)}
            </div>
            <span className="text-muted-foreground text-sm">{product.rating.toFixed(1)} ({product.reviews} reviews)</span>
          </div>

          <Separator className="my-6" />

          <p className="text-3xl font-bold text-primary">
            ₹{product.price.toFixed(2)} <span className="text-lg font-normal text-muted-foreground">/ {product.unit}</span>
          </p>
          
          <p className="mt-4 text-muted-foreground leading-relaxed">
            {product.description || `This is a high-quality product, grown with care and passion by ${product.seller}. Perfect for your daily needs, ensuring freshness and great taste.`}
          </p>
        
          <div className="mt-8 flex items-center gap-4">
            <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" className="h-10 w-10" onClick={() => updateQuantity(-1)}><Minus className="h-4 w-4" /></Button>
                <span className="text-xl font-bold w-12 text-center">{quantity}</span>
                <Button variant="outline" size="icon" className="h-10 w-10" onClick={() => updateQuantity(1)}><Plus className="h-4 w-4" /></Button>
            </div>
            <Button size="lg" className="flex-1" onClick={handleAddToCart}>
              <ShoppingCart className="h-5 w-5 mr-2" /> Add to Cart
            </Button>
          </div>
        </div>
      </div>
        
      {relatedProducts && relatedProducts.length > 0 && (
        <div className="mt-16">
            <h2 className="text-2xl font-bold font-headline mb-6">Related Products</h2>
             <Carousel
                opts={{
                    align: "start",
                    loop: true,
                }}
                className="w-full"
                >
                <CarouselContent>
                    {relatedProducts.map((p) => (
                    <CarouselItem key={p.id} className="md:basis-1/2 lg:basis-1/4">
                        <ProductCard product={p} />
                    </CarouselItem>
                    ))}
                </CarouselContent>
                <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 hidden md:flex" />
                <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 hidden md:flex" />
            </Carousel>
        </div>
      )}
    </div>
  );
}
