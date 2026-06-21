'use client';

import React, { useTransition, useMemo, useState } from 'react';
import { requestShippingPayment } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import type { Order } from '@/lib/types';
import { formatGHS } from '@/lib/currency';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, writeBatch } from 'firebase/firestore';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { AdminAuthGuard } from '@/components/admin-auth-guard';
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


export default function AdminOrdersPage() {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const firestore = useFirestore();

  const [shippingDialogOpen, setShippingDialogOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [shippingCost, setShippingCost] = useState('');

  const ordersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'orders'), orderBy('orderDate', 'desc'));
  }, [firestore]);

  const { data: orders, isLoading } = useCollection<Order>(ordersQuery);

  const openShippingDialog = (order: Order) => {
    setSelectedOrder(order);
    setShippingCost(order.shippingCost?.toString() || '');
    setShippingDialogOpen(true);
  };

  const handleRequestPayment = () => {
    if (!selectedOrder || !shippingCost || !firestore) return;
    const cost = parseFloat(shippingCost);
    if (isNaN(cost) || cost < 0) {
      toast({ variant: 'destructive', title: 'Invalid Cost', description: 'Please enter a valid shipping cost.' });
      return;
    }

    startTransition(async () => {
      try {
        // Client-side database update
        const orderRef = doc(firestore, 'orders', selectedOrder.id);
        const customerOrderRef = doc(firestore, `customers/${selectedOrder.userId}/preOrders`, selectedOrder.id);
        
        const updatePayload = {
          shippingCost: cost,
          status: 'Awaiting Shipping Payment',
          shippingPaymentStatus: 'Pending'
        };

        const batch = writeBatch(firestore);
        batch.update(orderRef, updatePayload);
        batch.update(customerOrderRef, updatePayload);
        await batch.commit();
        
        // Call server action just to send email
        const emailResult = await requestShippingPayment(selectedOrder.id, selectedOrder.email, cost);
        if (emailResult.error) {
           // The DB write succeeded, but email failed. Inform the user.
           toast({
             variant: 'destructive',
             title: 'DB Updated, but Email Failed',
             description: `Order status updated, but failed to send email: ${emailResult.error}`,
           });
        } else {
           toast({
            title: 'Success!',
            description: `Payment request sent for order ${selectedOrder.id}.`,
           });
        }
      } catch (dbError: any) {
         toast({
          variant: 'destructive',
          title: 'Database Error',
          description: dbError.message || "Could not update the order in the database.",
        });
      } finally {
        // UI updates regardless of outcome
        setShippingDialogOpen(false);
        setSelectedOrder(null);
        setShippingCost('');
      }
    });
  };
  
  return (
    <AdminAuthGuard>
      <div className="container mx-auto px-4 py-8 md:py-12">
        <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to Admin Dashboard
        </Link>
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Order Management</h1>
          <p className="text-muted-foreground">Manage all pre-orders.</p>
        </header>
        
        <Card>
          <CardHeader>
            <CardTitle>All Orders</CardTitle>
            <CardDescription>{isLoading ? 'Loading orders...' : `${orders?.length || 0} orders found.`}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-center">Order Status</TableHead>
                    <TableHead className="text-right">Shipping</TableHead>
                    <TableHead className="text-center">Shipping Payment</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                     <TableRow>
                      <TableCell colSpan={8} className="h-24 text-center">
                        <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                      </TableCell>
                    </TableRow>
                  ) : orders && orders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell className="font-mono">{order.id}</TableCell>
                      <TableCell>
                          <div className="font-medium">{order.customerName}</div>
                          <div className="text-sm text-muted-foreground">{order.email}</div>
                      </TableCell>
                      <TableCell>{new Date(order.orderDate).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right">{formatGHS(order.total, 'USD')}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant={
                          order.status === 'Delivered' ? 'default' : 
                          order.status === 'Awaiting Shipping Payment' ? 'destructive' :
                          'secondary'
                        }>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">{order.shippingCost ? formatGHS(order.shippingCost, 'GHS') : 'N/A'}</TableCell>
                       <TableCell className="text-center">
                        {order.shippingPaymentStatus ? (
                          <Badge variant={order.shippingPaymentStatus === 'Paid' ? 'secondary' : 'outline'}>
                            {order.shippingPaymentStatus}
                          </Badge>
                        ) : 'N/A'}
                      </TableCell>
                      <TableCell className="text-right">
                        {order.status === 'Processing' && (
                          <Button 
                            size="sm" 
                            onClick={() => openShippingDialog(order)}
                            disabled={isPending}
                          >
                            Set Shipping Cost
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

      <AlertDialog open={shippingDialogOpen} onOpenChange={setShippingDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Request Shipping Payment</AlertDialogTitle>
            <AlertDialogDescription>
              Enter the shipping cost for order <span className="font-mono">{selectedOrder?.id}</span>. This will update the order status and send a payment request email to the customer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="shipping-cost" className="text-right">
                Cost (GHS)
              </Label>
              <Input
                id="shipping-cost"
                type="number"
                value={shippingCost}
                onChange={(e) => setShippingCost(e.target.value)}
                className="col-span-3"
                placeholder="e.g., 50.00"
              />
            </div>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRequestPayment} disabled={isPending || !shippingCost}>
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Request Payment
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </AdminAuthGuard>
  );
}
