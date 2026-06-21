
'use client';

import { notFound, useParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import Image from 'next/image';
import { Package, Truck, Home, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import React, { useMemo, useEffect } from 'react';
import { formatGHS } from '@/lib/currency';
import { useFirestore, useDoc, useUser, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import type { Order } from '@/lib/types';


export default function OrderTrackingPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const firestore = useFirestore();
  const { user } = useUser();
  
  const orderRef = useMemoFirebase(() => {
    if (!firestore || !id || !user) return null;
    // First try to read from the customer-specific path
    return doc(firestore, `customers/${user.uid}/preOrders`, id);
  }, [firestore, id, user]);

  const { data: order, isLoading, error } = useDoc<Order>(orderRef);
  
  useEffect(() => {
    if (!isLoading && (error || !order)) {
      // Could add logic here to check the public `orders` collection if the user is an admin
      notFound();
    }
  }, [isLoading, error, order]);

  if (isLoading || !order) {
    return (
      <div className="container mx-auto px-4 py-8 md:py-12 flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  const statuses = ['Processing', 'Shipped', 'Delivered'];
  const currentStatusIndex = statuses.indexOf(order.status);
  const progressValue = ((currentStatusIndex + 1) / statuses.length) * 100;

  const statusIcons = {
    'Processing': <Package className="w-6 h-6" />,
    'Shipped': <Truck className="w-6 h-6" />,
    'Delivered': <Home className="w-6 h-6" />
  };

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Order Status</h1>
        <p className="text-muted-foreground">Order ID: <span className="font-mono">{order.id}</span></p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Tracking Details</CardTitle>
          <CardDescription>
            Placed on {new Date(order.orderDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          <div>
            <div className="mb-4">
                <Progress value={progressValue} aria-label={`Order status: ${order.status}`} />
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
                {statuses.map((status, index) => (
                    <div key={status} className={`flex flex-col items-center ${index <= currentStatusIndex ? 'text-primary font-semibold' : ''}`}>
                         {React.cloneElement(statusIcons[status as keyof typeof statusIcons], {
                            className: `w-6 h-6 mb-2 ${index <= currentStatusIndex ? 'text-primary' : ''}`
                         })}
                        <span>{status}</span>
                    </div>
                ))}
            </div>
          </div>
          
          <div className="border-t pt-6">
            <h3 className="font-semibold text-lg mb-4">Items in your order</h3>
            {order.items.map(({ product, quantity }) => (
                <div key={product.id} className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg">
                    <Image
                        src={product.images[0]}
                        alt={product.name}
                        width={64}
                        height={64}
                        className="rounded-md border object-cover"
                        data-ai-hint="product image"
                    />
                    <div className="flex-grow">
                        <Link href={`/products/${product.id}`} className="font-semibold hover:underline">{product.name}</Link>
                        <p className="text-sm text-muted-foreground">Quantity: {quantity}</p>
                    </div>
                    <p className="font-semibold">{formatGHS(product.price * quantity, product.currency)}</p>
                </div>
            ))}
          </div>

          <div className="flex justify-center mt-8">
            <Button variant="outline" asChild>
                <Link href="/products">Continue Shopping</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
