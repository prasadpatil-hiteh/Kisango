"use client"

import { useEffect, useState } from "react"
import { useSupabaseAuth } from "@/lib/supabase/auth-context"
import { useUser } from "@/lib/supabase/use-user"
import type { CartItem, Product } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

export function useCart() {
  const { user } = useUser()
  const { supabase } = useSupabaseAuth()
  const { toast } = useToast()
  const [cart, setCart] = useState<CartItem[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setCart([])
      setIsLoading(false)
      return
    }

    const loadCart = () => {
      try {
        const savedCart = localStorage.getItem(`cart_${user.id}`)
        setCart(savedCart ? JSON.parse(savedCart) : [])
      } catch (error) {
        console.error("Error loading cart:", error)
        setCart([])
      }
      setIsLoading(false)
    }

    loadCart()
  }, [user])

  const saveCart = (newCart: CartItem[]) => {
    if (!user) return
    setCart(newCart)
    localStorage.setItem(`cart_${user.id}`, JSON.stringify(newCart))
  }

  const addToCart = (product: Product, quantity: number) => {
    if (!user) {
      toast({
        title: "Error",
        description: "Please sign in to add items to cart",
        variant: "destructive",
      })
      return
    }

    const newCart = [...cart]
    const existingItem = newCart.find((item) => item.product.id === product.id)

    if (existingItem) {
      existingItem.quantity += quantity
    } else {
      newCart.push({
        id: `${product.id}_${Date.now()}`,
        product,
        quantity,
      })
    }

    saveCart(newCart)
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    })
  }

  const updateQuantity = (productId: string, newQuantity: number) => {
    const newCart = cart.filter((item) => {
      if (item.product.id === productId) {
        if (newQuantity <= 0) {
          toast({
            title: "Item removed",
            description: `${item.product.name} has been removed from your cart.`,
          })
          return false
        }
        return true
      }
      return true
    })

    const item = newCart.find((item) => item.product.id === productId)
    if (item) {
      item.quantity = newQuantity
    }

    saveCart(newCart)
  }

  const clearCart = () => {
    saveCart([])
    toast({
      title: "Cart cleared",
      description: "All items have been removed from your cart.",
    })
  }

  return { cart, isLoading, addToCart, updateQuantity, clearCart }
}
