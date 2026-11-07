
'use client';

import { notFound, useParams, useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import Image from 'next/image';
import { Package, Truck, Home, Loader2, Trash2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import React, { useMemo, useEffect, useState, useTransition } from 'react';
import { formatGHS } from '@/lib/currency';
import { useFirestore, useDoc, useUser, useMemoFirebase } from '@/firebase';
import { doc, deleteDoc } from 'firebase/firestore';
import type { Order } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

export default function OrderTrackingPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [isDeleting, startDeleting] = useTransition();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  
  const orderRef = useMemoFirebase(() => {
    if (!firestore || !id || !user) return null;
    return doc(firestore, `customers/${user.uid}/preOrders`, id);
  }, [firestore, id, user]);

  const { data: order, isLoading, error } = useDoc<Order>(orderRef);
  
  useEffect(() => {
    if (!isLoading && (error || !order)) {
      notFound();
    }
  }, [isLoading, error, order]);

  const handleDeleteOrder = () => {
    if (!firestore || !user || !id) return;

    startDeleting(async () => {
      try {
        await deleteDoc(doc(firestore, `customers/${user.uid}/preOrders`, id));
        toast({
          title: 'Order Deleted',
          description: `Order #${id} has been permanently deleted.`,
        });
        router.push('/orders');
      } catch (err: any) {
        toast({
          variant: 'destructive',
          title: 'Error Deleting Order',
          description: err.message || 'Failed to delete order.',
        });
      }
    });
  };

  if (isLoading || !order) {
    return (
      <div className="container mx-auto px-4 py-8 md:py-12 flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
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
      <Link href="/orders" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" />
        Back to My Orders
      </Link>

      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Order Status</h1>
          <p className="text-muted-foreground">Order ID: <span className="font-mono">{order.id}</span></p>
        </div>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => setShowDeleteConfirm(true)}
          className="gap-2"
        >
          <Trash2 className="w-4 h-4" />
          Delete Order
        </Button>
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

          <div className="flex justify-center gap-4 mt-8">
            <Button variant="outline" asChild>
                <Link href="/products">Continue Shopping</Link>
            </Button>
            <Button variant="destructive" onClick={() => setShowDeleteConfirm(true)}>
                <Trash2 className="mr-2 h-4 w-4" /> Delete Order
            </Button>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <Trash2 className="h-5 w-5" /> Delete Order?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete order <span className="font-mono font-semibold text-foreground">#{id}</span>?
              This action cannot be undone and will permanently remove this order from your account.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.preventDefault();
                handleDeleteOrder();
              }}
              disabled={isDeleting}
              className="bg-destructive hover:bg-destructive/90 text-white"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Deleting...
                </>
              ) : (
                'Delete Order'
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

