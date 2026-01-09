"use client"

import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Star, Plus } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { useUser } from "@/lib/supabase"
import type { Product } from "@/lib/types"
import { useCart } from "@/hooks/use-cart"
import { useToast } from "@/hooks/use-toast"
import { useState, useMemo } from "react"
import { useSearchParams } from "next/navigation"
import { products as allProducts } from "@/lib/data"

// 🚀 Product Card Component
const ProductCard = ({ product }: { product: Product }) => {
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
    <Card className="flex flex-col h-full overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
      <CardContent className="p-0">
        <Link href={`/market/${product.id}`}>
          <Image
            src={imageUrl || "/placeholder.svg"}
            alt={product.name}
            width={300}
            height={200}
            className="w-full h-48 object-cover"
          />
        </Link>
      </CardContent>

      <div className="p-4 flex flex-col flex-grow">
        <h3 className="font-semibold text-lg">{product.name}</h3>
        <p className="text-sm text-muted-foreground mt-1">by {product.seller}</p>

        <div className="flex items-center gap-1 mt-2 text-sm">
          <Star className="w-4 h-4 fill-accent text-accent" />
          <span>{product.rating.toFixed(1)}</span>
          <span className="text-muted-foreground">({product.reviews} reviews)</span>
        </div>

        <div className="mt-4 flex-grow" />

        <div className="flex items-end justify-between">
          <div className="text-xl font-bold text-primary">
            ₹{product.price.toFixed(2)}
            <span className="text-sm text-muted-foreground">/{product.unit}</span>
          </div>
          <Button size="sm" onClick={handleAddToCart}>
            <Plus className="h-4 w-4 mr-1" /> Add
          </Button>
        </div>
      </div>
    </Card>
  )
}

// Filters UI
const categories = ["Vegetables", "Fruits", "Grains", "Dairy"]
const ratings = [5, 4, 3, 2, 1]

const FilterSidebar = ({ selectedCategories, onCategoryChange, selectedRating, onRatingChange, onClearFilters }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Filters</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <Accordion type="multiple" defaultValue={["category", "rating"]}>
          {/* CATEGORY */}
          <AccordionItem value="category">
            <AccordionTrigger className="font-semibold">Category</AccordionTrigger>
            <AccordionContent className="space-y-2 pt-2">
              {categories.map((cat) => (
                <div key={cat} className="flex items-center space-x-2">
                  <Checkbox
                    id={cat}
                    checked={selectedCategories.includes(cat)}
                    onCheckedChange={(checked) => onCategoryChange(cat, Boolean(checked))}
                  />
                  <Label htmlFor={cat}>{cat}</Label>
                </div>
              ))}
            </AccordionContent>
          </AccordionItem>

          {/* RATING */}
          <AccordionItem value="rating">
            <AccordionTrigger className="font-semibold">Rating</AccordionTrigger>
            <AccordionContent className="space-y-2 pt-2">
              {ratings.map((rating) => (
                <div key={rating} className="flex items-center space-x-2">
                  <Checkbox
                    id={`rating-${rating}`}
                    checked={selectedRating === rating}
                    onCheckedChange={() => onRatingChange(rating)}
                  />

                  <Label htmlFor={`rating-${rating}`} className="flex items-center">
                    {Array.from({ length: rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-accent text-accent" />
                    ))}
                    {Array.from({ length: 5 - rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 text-muted-foreground/50" />
                    ))}
                    <span className="ml-2 text-muted-foreground">& up</span>
                  </Label>
                </div>
              ))}
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <Button variant="outline" className="w-full bg-transparent" onClick={onClearFilters}>
          Clear Filters
        </Button>
      </CardContent>
    </Card>
  )
}

// 🚀 MAIN MARKET CONTENT
export default function MarketContent() {
  const searchParams = useSearchParams()
  const searchQuery = searchParams.get("search") || ""

  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [selectedRating, setSelectedRating] = useState<number>(0)

  // Filtering logic
  const filteredProducts = useMemo(() => {
    return allProducts.filter((p) => {
      const matchesQuery =
        searchQuery.length > 0
          ? p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.category.toLowerCase().includes(searchQuery.toLowerCase())
          : true

      const matchesCategory = selectedCategories.length > 0 ? selectedCategories.includes(p.category) : true

      const matchesRating = selectedRating > 0 ? p.rating >= selectedRating : true

      return matchesQuery && matchesCategory && matchesRating
    })
  }, [searchQuery, selectedCategories, selectedRating])

  // Handlers
  const handleCategoryChange = (cat: string, checked: boolean) => {
    setSelectedCategories((prev) => (checked ? [...prev, cat] : prev.filter((c) => c !== cat)))
  }

  const handleRatingChange = (rating: number) => {
    setSelectedRating((prev) => (prev === rating ? 0 : rating))
  }

  const handleClearFilters = () => {
    setSelectedCategories([])
    setSelectedRating(0)
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold font-headline">Agricultural Market</h1>
        <p className="text-muted-foreground mt-2">
          {searchQuery
            ? `Showing results for "${searchQuery}"`
            : "Find fresh produce directly from farmers across India."}
        </p>
      </div>

      {/* Layout */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
        {/* Sidebar */}
        <aside className="md:col-span-1 sticky top-20">
          <FilterSidebar
            selectedCategories={selectedCategories}
            onCategoryChange={handleCategoryChange}
            selectedRating={selectedRating}
            onRatingChange={handleRatingChange}
            onClearFilters={handleClearFilters}
          />
        </aside>

        {/* Products */}
        <main className="md:col-span-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="text-center py-20">
              <h2 className="text-2xl font-semibold">No Products Found</h2>
              <p className="mt-2 text-muted-foreground">Try different filters or search again.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
