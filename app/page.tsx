"use client"

import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { placeholderImages } from "@/lib/placeholder-images"
import { cn } from "@/lib/utils"
import { ArrowRight, Briefcase, Handshake, Sprout, Star } from "lucide-react"
import type { Product, Blog } from "@/lib/types"
import { Skeleton } from "@/components/ui/skeleton"
import { useToast } from "@/hooks/use-toast"
import { useCart } from "@/hooks/use-cart"
import { useUser } from "@/lib/supabase/use-user"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import Autoplay from "embla-carousel-autoplay"
import { blogs } from "@/lib/blogs"

const adSlides = [
  {
    id: "slide1",
    imageId: "ad-slide-1",
    headline: "Fresh Produce, Directly From the Farm",
    description: "Get the best quality vegetables, fruits, and grains delivered to your doorstep.",
    link: "/market",
    buttonText: "Shop Now",
    overlay: "bg-black/40",
  },
  {
    id: "slide2",
    imageId: "ad-slide-2",
    headline: "Sweet & Juicy Fruits",
    description: "A wide variety of seasonal and exotic fruits available now.",
    link: "/market?category=Fruits",
    buttonText: "Shop Now",
    overlay: "bg-black/40",
  },
  {
    id: "slide3",
    imageId: "job-1",
    headline: "Need Help on Your Farm?",
    description:
      "Find reliable and skilled agricultural workers for your needs. Post a job today and connect with the right talent.",
    link: "/jobs",
    buttonText: "Post a Job",
    overlay: "bg-black/40",
  },
]

const ProductCard = ({ product, className }: { product: Product; className?: string }) => {
  const { toast } = useToast()
  const { user } = useUser()
  const { addToCart } = useCart()

  const handleAddToCart = () => {
    if (!user) {
      toast({
        variant: "destructive",
        title: "Please log in",
        description: "You need to be logged in to add items to your cart.",
      })
      return
    }
    addToCart(product, 1)
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    })
  }

  const imageUrl = product.imageUrl || "/placeholder.jpg"

  return (
    <Card
      className={cn(
        "w-full overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-300 border bg-card",
        className,
      )}
    >
      <CardContent className="p-0">
        <Link href={`/market/${product.id}`} className="block relative h-40 w-full">
          <Image src={imageUrl || "/placeholder.svg"} alt={product.name} fill className="object-cover" />
        </Link>
        <div className="p-4">
          <h3 className="font-semibold text-lg truncate" title={product.name}>
            {product.name}
          </h3>
          <p className="text-muted-foreground text-sm">{product.seller}</p>
          <div className="flex items-center gap-1 mt-2 text-sm">
            <Star className="w-4 h-4 fill-accent text-accent" />
            <span>{product.rating.toFixed(1)}</span>
            <span className="text-muted-foreground">({product.reviews} reviews)</span>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <p className="text-primary font-bold text-lg">
              ₹{product.price.toFixed(2)}{" "}
              <span className="text-sm font-normal text-muted-foreground">/ {product.unit}</span>
            </p>
            <Button size="sm" onClick={handleAddToCart}>
              Add
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

const featureLinks = [
  {
    title: "Sell Your Produce",
    href: "/sell",
    icon: Sprout,
    description: "List your farm products and reach thousands of buyers directly.",
    imageId: "hero-3",
  },
  {
    title: "Find Agri Jobs",
    href: "/jobs",
    icon: Briefcase,
    description: "Discover job opportunities in the agriculture sector near you.",
    imageId: "job-1",
  },
  {
    title: "Lease Your Land",
    href: "/land",
    icon: Handshake,
    description: "Partner with us to unlock your land's potential with fair lease agreements.",
    imageId: "land-1",
  },
]

const BlogCard = ({ post }: { post: Blog }) => {
  return (
    <Card className="overflow-hidden flex flex-col h-full group">
      <div className="relative h-48 w-full overflow-hidden">
        <Image
          src={post.imageUrl || "/placeholder.svg"}
          alt={post.title}
          fill
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <CardHeader>
        <CardTitle className="text-lg font-headline">{post.title}</CardTitle>
        <p className="text-xs text-muted-foreground pt-1">{post.date}</p>
      </CardHeader>
      <CardContent className="flex-grow">
        <p className="text-sm text-muted-foreground line-clamp-3">{post.excerpt}</p>
      </CardContent>
      <CardContent>
        <Button variant="link" asChild className="p-0">
          <Link href={`/blog/${post.id}`}>
            Read More <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}

export default function Home() {
  // In production, you would fetch products from Supabase database using useEffect
  const products: Product[] = []
  const isLoading = false

  const farmFieldImageUrl = placeholderImages.find((p) => p.id === "ad-slide-1")?.imageUrl || ""
  const specialOfferImageUrl = placeholderImages.find((p) => p.id === "hero-3")?.imageUrl || ""

  return (
    <div className="flex flex-col gap-8 md:gap-12 pb-12">
      <section className="w-full">
        <Carousel
          className="w-full"
          plugins={[Autoplay({ delay: 5000, stopOnInteraction: true })]}
          opts={{ loop: true }}
        >
          <CarouselContent>
            {adSlides.map((slide) => {
              const image = placeholderImages.find((p) => p.id === slide.imageId)
              return (
                <CarouselItem key={slide.id}>
                  <div className="relative w-full h-[400px] md:h-[500px]">
                    <Image
                      src={image?.imageUrl || "/placeholder.jpg"}
                      alt={image?.description || "Promotional image"}
                      fill
                      className="object-cover"
                      priority={slide.id === "slide1"}
                    />
                    <div className={cn("absolute inset-0", slide.overlay)} />
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white p-4">
                      <h1 className="text-4xl md:text-6xl font-bold font-headline drop-shadow-lg">{slide.headline}</h1>
                      <p className="mt-4 text-lg md:text-xl max-w-2xl drop-shadow">{slide.description}</p>
                      <Button asChild className="mt-8" size="lg">
                        <Link href={slide.link}>
                          {slide.buttonText} <ArrowRight className="ml-2 h-5 w-5" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                </CarouselItem>
              )
            })}
          </CarouselContent>
          <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 hidden md:flex" />
          <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 hidden md:flex" />
        </Carousel>
      </section>

      <section className="container mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold font-headline">What We Offer</h2>
          <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">One platform for all your agricultural needs.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featureLinks.map((link) => {
            const image = placeholderImages.find((p) => p.id === link.imageId)
            return (
              <Link href={link.href} key={link.title} className="group block rounded-lg shadow-lg overflow-hidden">
                <div className="relative h-80 w-full">
                  <div className="overflow-hidden h-full w-full">
                    <Image
                      src={image?.imageUrl || "/placeholder.jpg"}
                      alt={link.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="absolute inset-0 bg-black/50 group-hover:bg-black/60 transition-colors" />
                  <CardContent className="absolute inset-0 p-6 flex flex-col items-start gap-4 h-full text-primary-foreground">
                    <div className="bg-white/20 text-white p-3 rounded-full">
                      <link.icon className="h-8 w-8" />
                    </div>
                    <h3 className="text-2xl font-bold font-headline">{link.title}</h3>
                    <p className="text-primary-foreground/80 flex-grow">{link.description}</p>
                    <span className="font-semibold text-white flex items-center">
                      Get Started <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </CardContent>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      <section className="relative py-16">
        <Image
          src={specialOfferImageUrl || "/placeholder.svg"}
          alt="Fresh vegetables in hands"
          fill
          className="object-cover -z-10"
        />
        <div className="absolute inset-0 bg-primary/80 -z-10" />
        <div className="container mx-auto px-4 text-center text-primary-foreground">
          <h2 className="text-4xl font-bold font-headline">Get 20% Off Your First Order</h2>
          <p className="mt-4 text-lg max-w-2xl mx-auto text-primary-foreground/90">
            Shop fresh produce directly from local farms and enjoy a special discount on us. Use code{" "}
            <span className="font-bold bg-primary-foreground/20 px-2 py-1 rounded-md">KISAN20</span> at checkout.
          </p>
          <Button asChild variant="secondary" size="lg" className="mt-8">
            <Link href="/market">
              Shop Now <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </section>

      <section className="py-12 relative">
        <Image
          src={farmFieldImageUrl || "/placeholder.svg"}
          alt="Farm field background"
          fill
          className="object-cover -z-10"
        />
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm -z-10" />
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold font-headline mb-6 text-foreground">Fresh From The Farms</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {isLoading &&
              Array.from({ length: 8 }).map((_, i) => (
                <Card key={i}>
                  <Skeleton className="w-full h-40" />
                  <CardContent className="p-4 space-y-2">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <div className="flex justify-between items-center pt-2">
                      <Skeleton className="h-6 w-1/4" />
                      <Skeleton className="h-8 w-16" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            {products?.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="text-center mt-8">
            <Button asChild variant="outline" className="bg-background/80 hover:bg-background">
              <Link href="/market">
                View All Products <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold font-headline">From Our Blog</h2>
          <p className="text-muted-foreground mt-2 max-w-2xl mx-auto">
            Latest news, tips, and stories from the agricultural world.
          </p>
        </div>
        <Carousel
          opts={{
            align: "start",
            loop: true,
          }}
          className="w-full"
        >
          <CarouselContent>
            {blogs.map((post) => (
              <CarouselItem key={post.id} className="md:basis-1/2 lg:basis-1/3">
                <div className="p-1">
                  <BlogCard post={post} />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="absolute left-[-50px] top-1/2 -translate-y-1/2 hidden lg:flex" />
          <CarouselNext className="absolute right-[-50px] top-1/2 -translate-y-1/2 hidden lg:flex" />
        </Carousel>
      </section>
    </div>
  )
}
