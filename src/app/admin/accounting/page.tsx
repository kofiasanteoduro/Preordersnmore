
'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { format } from 'date-fns';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import type { Transaction } from '@/lib/types';
import { collection, query, orderBy } from 'firebase/firestore';
import { formatGHS } from '@/lib/currency';
import { cn } from '@/lib/utils';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, ArrowLeft, PlusCircle } from 'lucide-react';
import { AdminAuthGuard } from '@/components/admin-auth-guard';

export default function AdminAccountingPage() {
  const firestore = useFirestore();

  const transactionsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'transactions'), orderBy('transactionDate', 'desc'));
  }, [firestore]);

  const { data: transactions, isLoading } = useCollection<Transaction>(transactionsQuery);

  return (
    <AdminAuthGuard>
      <div className="container mx-auto px-4 py-8 md:py-12">
        <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to Admin Dashboard
        </Link>
        <header className="mb-8 flex items-center justify-between">
            <div>
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Accounting Ledger</h1>
                <p className="text-muted-foreground">View all financial transactions.</p>
            </div>
            <Button disabled>
                <PlusCircle className="mr-2 h-4 w-4" />
                Create Transaction
            </Button>
        </header>
        
        <Card>
          <CardHeader>
            <CardTitle>All Transactions</CardTitle>
            <CardDescription>{isLoading ? 'Loading transactions...' : `${transactions?.length || 0} transactions found.`}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-center">Type</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                     <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center">
                        <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                      </TableCell>
                    </TableRow>
                  ) : transactions && transactions.length > 0 ? (
                    transactions.map((tx) => (
                    <TableRow key={tx.id}>
                        <TableCell>{format(new Date(tx.transactionDate), 'PPp')}</TableCell>
                        <TableCell>
                            <div className="font-medium">{tx.customerName}</div>
                            <div className="text-xs text-muted-foreground font-mono">{tx.orderId}</div>
                        </TableCell>
                        <TableCell>{tx.description}</TableCell>
                        <TableCell className="text-center">
                            <Badge variant={tx.type === 'Credit' ? 'secondary' : 'outline'}>{tx.type}</Badge>
                        </TableCell>
                        <TableCell className="text-center">
                            <Badge variant={
                                tx.status === 'Completed' ? 'default' :
                                tx.status === 'Failed' ? 'destructive' :
                                'secondary'
                            }>{tx.status}</Badge>
                        </TableCell>
                        <TableCell className={cn(
                            "text-right font-semibold font-mono",
                            tx.type === 'Credit' ? 'text-green-600' : 'text-destructive'
                        )}>
                            {tx.type === 'Credit' ? '+' : '-'} {formatGHS(tx.amount, tx.currency)}
                        </TableCell>
                    </TableRow>
                  ))) : (
                     <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                            No transactions found.
                        </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminAuthGuard>
  );
}
