'use client';

import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ListOrdered, MessageSquare, ArrowRight, Package, Landmark, Coins, FileText } from 'lucide-react';
import { AdminAuthGuard } from '@/components/admin-auth-guard';

export default function AdminPage() {
  return (
    <AdminAuthGuard>
      <div className="container mx-auto px-4 py-8 md:py-12">
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage your store and view customer interactions.</p>
        </header>
        
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="flex flex-col">
              <CardHeader>
                  <div className="flex items-center gap-4">
                      <div className="bg-primary/10 p-3 rounded-full">
                          <ListOrdered className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                          <CardTitle>Order Management</CardTitle>
                          <CardDescription>View and process all customer pre-orders.</CardDescription>
                      </div>
                  </div>
              </CardHeader>
              <CardContent className="flex-grow flex items-center justify-center">
                  <Button asChild>
                      <Link href="/admin/orders">
                          View All Orders <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                  </Button>
              </CardContent>
          </Card>
          <Card className="flex flex-col">
              <CardHeader>
                  <div className="flex items-center gap-4">
                      <div className="bg-primary/10 p-3 rounded-full">
                          <Package className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                          <CardTitle>Product Management</CardTitle>
                          <CardDescription>Add, edit, and manage products.</CardDescription>
                      </div>
                  </div>
              </CardHeader>
              <CardContent className="flex-grow flex items-center justify-center">
                  <Button asChild>
                      <Link href="/admin/products">
                          Manage Products <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                  </Button>
              </CardContent>
          </Card>
          <Card className="flex flex-col">
              <CardHeader>
                  <div className="flex items-center gap-4">
                      <div className="bg-primary/10 p-3 rounded-full">
                          <Landmark className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                          <CardTitle>Accounting</CardTitle>
                          <CardDescription>View financial transactions and ledger.</CardDescription>
                      </div>
                  </div>
              </CardHeader>
              <CardContent className="flex-grow flex items-center justify-center">
                  <Button asChild>
                      <Link href="/admin/accounting">
                          View Ledger <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                  </Button>
              </CardContent>
          </Card>
          <Card className="flex flex-col">
              <CardHeader>
                  <div className="flex items-center gap-4">
                      <div className="bg-primary/10 p-3 rounded-full">
                          <Coins className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                          <CardTitle>Customer Offers</CardTitle>
                          <CardDescription>Review and manage customer price negotiation offers.</CardDescription>
                      </div>
                  </div>
              </CardHeader>
              <CardContent className="flex-grow flex items-center justify-center">
                  <Button asChild>
                      <Link href="/admin/offers">
                          Manage Offers <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                  </Button>
              </CardContent>
          </Card>
          <Card className="flex flex-col">
              <CardHeader>
                  <div className="flex items-center gap-4">
                      <div className="bg-primary/10 p-3 rounded-full">
                          <MessageSquare className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                          <CardTitle>Chat History</CardTitle>
                          <CardDescription>Review conversations with the AI support assistant.</CardDescription>
                      </div>
                  </div>
              </CardHeader>
              <CardContent className="flex-grow flex items-center justify-center">
                  <Button asChild>
                      <Link href="/admin/chat-history">
                          View Chat History <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                  </Button>
              </CardContent>
          </Card>
          <Card className="flex flex-col border-primary/30 bg-primary/5">
              <CardHeader>
                  <div className="flex items-center gap-4">
                      <div className="bg-primary p-3 rounded-full text-white">
                          <Coins className="h-6 w-6" />
                      </div>
                      <div>
                          <CardTitle className="text-primary">Featured Deals</CardTitle>
                          <CardDescription>Create and update promo deal cards in Ghana Cedis (GH₵).</CardDescription>
                      </div>
                  </div>
              </CardHeader>
              <CardContent className="flex-grow flex items-center justify-center">
                  <Button asChild className="bg-primary hover:bg-blue-700">
                      <Link href="/admin/featured-deals">
                          Manage Featured Deals <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                  </Button>
              </CardContent>
          </Card>
          <Card className="flex flex-col">
              <CardHeader>
                  <div className="flex items-center gap-4">
                      <div className="bg-primary/10 p-3 rounded-full">
                          <FileText className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                          <CardTitle>Policies & Pages</CardTitle>
                          <CardDescription>Edit Terms of Service, Privacy, Payments, and Refund policies.</CardDescription>
                      </div>
                  </div>
              </CardHeader>
              <CardContent className="flex-grow flex items-center justify-center">
                  <Button asChild>
                      <Link href="/admin/policies">
                          Edit Policies <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                  </Button>
              </CardContent>
          </Card>
        </div>
      </div>
    </AdminAuthGuard>
  );
}
