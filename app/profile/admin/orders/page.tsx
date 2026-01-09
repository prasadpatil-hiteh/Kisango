"use client"

import type { Order } from "@/lib/types"
import Link from "next/link"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { ShoppingCart } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Badge } from "@/components/ui/badge"
import { useUser } from "@/lib/supabase/use-user"

type EnrichedOrder = Order & { customerEmail?: string }

const getStatusVariant = (status: Order["status"]) => {
  switch (status) {
    case "Delivered":
      return "default"
    case "Shipped":
    case "Out for Delivery":
      return "secondary"
    case "Pending":
      return "outline"
    case "Cancelled":
      return "destructive"
    default:
      return "default"
  }
}

function AdminOrdersSkeleton() {
  return (
    <div>
      <CardHeader>
        <CardTitle className="text-2xl font-headline">Manage All Orders</CardTitle>
        <CardDescription>A live view of all orders placed on the platform.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Customer Email</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[...Array(5)].map((_, i) => (
              <TableRow key={i}>
                <TableCell>
                  <Skeleton className="h-5 w-24" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-5 w-40" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-5 w-16" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-8 w-28" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </div>
  )
}

export default function AdminOrdersPage() {
  const { user } = useUser()
  const { toast } = useToast()
  const [enrichedOrders, setEnrichedOrders] = useState<EnrichedOrder[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setIsLoading(false)
      return
    }

    const loadOrders = () => {
      try {
        const savedOrders = localStorage.getItem(`orders_${user.id}`)
        setEnrichedOrders(savedOrders ? JSON.parse(savedOrders) : [])
      } catch (error) {
        console.error("Error loading orders:", error)
        setEnrichedOrders([])
      }
      setIsLoading(false)
    }

    loadOrders()
  }, [user])

  const handleStatusChange = (orderId: string, customerId: string, newStatus: Order["status"]) => {
    const updatedOrders = enrichedOrders.map((order) =>
      order.id === orderId ? { ...order, status: newStatus } : order,
    )
    setEnrichedOrders(updatedOrders)
    if (user) {
      localStorage.setItem(`orders_${user.id}`, JSON.stringify(updatedOrders))
    }
    toast({
      title: "Order Status Updated",
      description: `Order #${orderId.substring(0, 8)} is now ${newStatus}.`,
    })
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-1/4" />
        <Skeleton className="h-64 w-full" />
      </div>
    )
  }

  if (!enrichedOrders.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Orders</CardTitle>
          <CardDescription>You haven't placed any orders yet.</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold">Orders</h2>
        <p className="text-gray-600">Manage your orders here</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" />
            Order Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Order ID</TableHead>
                <TableHead>Customer Email</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {enrichedOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell>
                    <p className="font-mono text-sm font-semibold text-primary">#{order.id.substring(0, 8)}</p>
                    <p className="text-xs text-muted-foreground">{new Date(order.createdAt).toLocaleString()}</p>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-sm">{order.customerEmail}</p>
                    <p className="text-xs text-muted-foreground font-mono">{order.customerId}</p>
                  </TableCell>
                  <TableCell className="font-bold">₹{order.total.toFixed(2)}</TableCell>
                  <TableCell>
                    <Select
                      value={order.status}
                      onValueChange={(status) =>
                        handleStatusChange(order.id, order.customerId, status as Order["status"])
                      }
                    >
                      <SelectTrigger className="w-[160px] capitalize">
                        <SelectValue>
                          <Badge variant={getStatusVariant(order.status)} className="capitalize">
                            {order.status}
                          </Badge>
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="processing">Processing</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/profile/admin/orders/${order.id}/invoice`}>View Invoice</Link>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
