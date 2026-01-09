import { Suspense } from "react"
import MarketContent from "@/components/market-content"

export default function MarketPage() {
  return (
    <Suspense fallback={<div className="container mx-auto px-4 py-8">Loading...</div>}>
      <MarketContent />
    </Suspense>
  )
}
