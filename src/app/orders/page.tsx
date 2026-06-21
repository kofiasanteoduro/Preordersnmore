
'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import type { Order } from '@/lib/types';
import { collection, query, orderBy } from 'firebase/firestore';


import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowRight, PackageSearch, LogIn, CreditCard } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { formatGHS } from '@/lib/currency';

export default function OrdersPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  const userOrdersQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, `customers/${user.uid}/preOrders`), orderBy('orderDate', 'desc'));
  }, [firestore, user]);

  const { data: userOrders, isLoading } = useCollection<Order>(userOrdersQuery);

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
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">My Orders</h1>
        <p className="text-muted-foreground">Review your pre-order history and track their status.</p>
      </header>
      
      <Card>
        <CardHeader>
          <CardTitle>Your Pre-orders</CardTitle>
          <CardDescription>{isLoading ? 'Loading orders...' : `${userOrders?.length || 0} orders found.`}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg">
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
                        <TableCell className="font-mono">{order.id}</TableCell>
                        <TableCell>{new Date(order.orderDate).toLocaleDateString()}</TableCell>
                        <TableCell className="text-right">{formatGHS(order.total, 'USD')}</TableCell>
                        <TableCell className="text-center">
                            <Badge variant={
                                order.status === 'Delivered' ? 'default' : 
                                order.status === 'Awaiting Shipping Payment' ? 'destructive' :
                                order.status === 'Pending Payment' ? 'outline' :
                                'secondary'
                            }>
                                {order.status}
                            </Badge>
                        </TableCell>
                        <TableCell className="text-right space-x-2">
                             {order.status === 'Awaiting Shipping Payment' && (
                                <Button asChild>
                                    {/* This link will be implemented in a future step */}
                                    <Link href="#">
                                       <CreditCard className="mr-2 h-4 w-4" />
                                       Pay for Shipping
                                    </Link>
                                </Button>
                             )}
                             {order.shippingPaymentStatus === 'Paid' && (
                                <Button asChild variant="secondary">
                                     {/* This link will be implemented in a future step */}
                                    <Link href="#">
                                       View Receipt
                                    </Link>
                                </Button>
                             )}
                            <Button asChild size="sm" variant="outline">
                                <Link href={`/orders/${order.id}`}>
                                    Track Order <ArrowRight className="ml-2 h-4 w-4" />
                                </Link>
                            </Button>
                        </TableCell>
                    </TableRow>
                    ))
                ) : (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center h-24 text-muted-foreground">
                             <div className="flex flex-col items-center justify-center gap-2">
                                <PackageSearch className="h-10 w-10" />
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
    </div>
  );
}
