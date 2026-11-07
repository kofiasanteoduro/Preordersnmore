'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, deleteDoc, doc } from 'firebase/firestore';
import { AdminAuthGuard } from '@/components/admin-auth-guard';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Loader2, Trash2, Coins, Calendar, ArrowUpRight } from 'lucide-react';
import { formatGHS } from '@/lib/currency';
import { useToast } from '@/hooks/use-toast';
import type { Offer } from '@/lib/types';
import { cn } from '@/lib/utils';

export default function AdminOffersPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [filter, setFilter] = useState<'All' | 'Accepted' | 'Rejected'>('All');

  const offersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'offers'), orderBy('createdAt', 'desc'));
  }, [firestore]);

  const { data: offers, loading, error } = useCollection<Offer>(offersQuery);

  const handleDeleteOffer = async (id: string) => {
    if (!firestore) return;
    try {
      await deleteDoc(doc(firestore, 'offers', id));
      toast({
        title: "Offer deleted",
        description: "The price negotiation offer was permanently removed from history.",
      });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: err.message || "Failed to delete offer.",
      });
    }
  };

  const filteredOffers = (offers || []).filter((o) => {
    if (filter === 'All') return true;
    return o.status === filter;
  });

  return (
    <AdminAuthGuard>
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-3">
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Link>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Customer Offers</h1>
            <p className="text-muted-foreground">Audit, review, and analyze customer price negotiation bids.</p>
          </div>

          <div className="flex gap-2">
            {(['All', 'Accepted', 'Rejected'] as const).map((type) => (
              <Button
                key={type}
                variant={filter === type ? 'default' : 'outline'}
                size="sm"
                onClick={() => setFilter(type)}
              >
                {type}
              </Button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : error ? (
          <Card className="border-destructive">
            <CardHeader>
              <CardTitle className="text-destructive">Error loading offers</CardTitle>
              <CardDescription>{error.message}</CardDescription>
            </CardHeader>
          </Card>
        ) : filteredOffers.length === 0 ? (
          <Card className="border-dashed bg-muted/20 p-12 text-center">
            <Coins className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-bold">No negotiation offers found</h3>
            <p className="text-muted-foreground text-sm max-w-md mx-auto mt-1">
              {filter === 'All'
                ? "Customers haven't submitted any custom price offers yet."
                : `There are currently no offers with the status '${filter}'.`}
            </p>
          </Card>
        ) : (
          <div className="border rounded-lg overflow-hidden bg-card shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-muted/50 border-b text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    <th className="p-4">Customer Details</th>
                    <th className="p-4">Product Details</th>
                    <th className="p-4">Original Price</th>
                    <th className="p-4">Offered Price</th>
                    <th className="p-4">Savings Offered</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Date</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-sm">
                  {filteredOffers.map((offer) => {
                    const savingsPercentage = Math.round(((offer.productPrice - offer.offeredPrice) / offer.productPrice) * 100);
                    return (
                      <tr key={offer.id} className="hover:bg-muted/10 transition-colors">
                        <td className="p-4">
                          <div className="font-semibold">{offer.customerName}</div>
                          <div className="text-xs text-muted-foreground font-mono">{offer.customerEmail}</div>
                        </td>
                        <td className="p-4">
                          <Link href={`/products/${offer.productId}`} className="font-semibold text-primary hover:underline flex items-center gap-1">
                            {offer.productName}
                            <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
                          </Link>
                        </td>
                        <td className="p-4 font-medium">
                          {formatGHS(offer.productPrice, offer.currency)}
                        </td>
                        <td className="p-4 font-bold text-foreground">
                          {formatGHS(offer.offeredPrice, offer.currency)}
                        </td>
                        <td className="p-4 font-medium text-green-600 dark:text-green-400">
                          {savingsPercentage > 0 ? `-${savingsPercentage}%` : '0%'}
                        </td>
                        <td className="p-4">
                          <Badge className={cn(
                            offer.status === 'Accepted' ? 'bg-green-600 hover:bg-green-600 text-white' : 'bg-destructive hover:bg-destructive text-destructive-foreground'
                          )}>
                            {offer.status}
                          </Badge>
                        </td>
                        <td className="p-4 text-xs text-muted-foreground">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5" />
                            <span>{new Date(offer.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div>{new Date(offer.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                        </td>
                        <td className="p-4 text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-destructive hover:bg-destructive/10"
                            onClick={() => handleDeleteOffer(offer.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </AdminAuthGuard>
  );
}
