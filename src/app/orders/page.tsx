
'use client';

import React, { useState, useTransition } from 'react';
import Link from 'next/link';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import type { Order } from '@/lib/types';
import { collection, query, orderBy, doc, deleteDoc } from 'firebase/firestore';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowRight, PackageSearch, LogIn, CreditCard, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatGHS } from '@/lib/currency';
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

export default function OrdersPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isDeleting, startDeleting] = useTransition();

  const [orderToDelete, setOrderToDelete] = useState<Order | null>(null);

  const userOrdersQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, `customers/${user.uid}/preOrders`), orderBy('orderDate', 'desc'));
  }, [firestore, user]);

  const { data: userOrders, isLoading } = useCollection<Order>(userOrdersQuery);

  const handleDeleteOrder = () => {
    if (!orderToDelete || !user || !firestore) return;

    startDeleting(async () => {
      try {
        await deleteDoc(doc(firestore, `customers/${user.uid}/preOrders`, orderToDelete.id));
        toast({
          title: 'Order Deleted',
          description: `Order #${orderToDelete.id} was successfully removed.`,
        });
        setOrderToDelete(null);
      } catch (err: any) {
        toast({
          variant: 'destructive',
          title: 'Error Deleting Order',
          description: err.message || 'Failed to delete order.',
        });
      }
    });
  };

  if (isUserLoading) {
    return (
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8 md:py-16 flex items-center justify-center">
        <Card className="max-w-md w-full text-center">
          <CardHeader>
            <div className="mx-auto bg-primary/10 rounded-full p-3 w-fit">
              <LogIn className="h-10 w-10 text-primary" />
            </div>
            <CardTitle className="text-3xl mt-4">Please Log In</CardTitle>
            <CardDescription className="text-lg text-muted-foreground">
              You need to be logged in to view your orders.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button asChild size="lg" className="w-full">
              <Link href="/login">Login to Your Account</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">My Orders</h1>
        <p className="text-muted-foreground">Review your pre-order history, track their status, or remove old orders.</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Your Pre-orders</CardTitle>
          <CardDescription>{isLoading ? 'Loading orders...' : `${userOrders?.length || 0} orders found.`}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead className="text-center">Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-24 text-center">
                      <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                    </TableCell>
                  </TableRow>
                ) : userOrders && userOrders.length > 0 ? (
                  userOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono text-xs md:text-sm">{order.id}</TableCell>
                      <TableCell>{new Date(order.orderDate).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right font-semibold">{formatGHS(order.total, 'GHS')}</TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant={
                            order.status === 'Delivered'
                              ? 'default'
                              : order.status === 'Awaiting Shipping Payment'
                              ? 'destructive'
                              : order.status === 'Pending Payment'
                              ? 'outline'
                              : 'secondary'
                          }
                        >
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {order.status === 'Awaiting Shipping Payment' && (
                            <Button asChild size="sm">
                              <Link href="#">
                                <CreditCard className="mr-1.5 h-3.5 w-3.5" />
                                Pay Shipping
                              </Link>
                            </Button>
                          )}
                          <Button asChild size="sm" variant="outline">
                            <Link href={`/orders/${order.id}`}>
                              Track <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
                            </Link>
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                            onClick={() => setOrderToDelete(order)}
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete order</span>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center h-32 text-muted-foreground">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <PackageSearch className="h-10 w-10 text-muted-foreground/60" />
                        <span>You haven't placed any orders yet.</span>
                        <Button asChild size="sm" className="mt-2">
                          <Link href="/products">Start Shopping</Link>
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Confirmation Dialog for Deleting Order */}
      <AlertDialog open={!!orderToDelete} onOpenChange={(open) => !open && setOrderToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <Trash2 className="h-5 w-5" /> Delete Order?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete order <span className="font-mono font-semibold text-foreground">#{orderToDelete?.id}</span>?
              This action cannot be undone and will permanently remove this order from your order history.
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

