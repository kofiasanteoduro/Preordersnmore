
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { formatGHS } from '@/lib/currency';
import { useState, useTransition } from 'react';
import type { Product } from '@/lib/types';
import { useFirestore, useCollection, useMemoFirebase, errorEmitter, FirestorePermissionError } from '@/firebase';
import { collection, query, doc, deleteDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';


import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { ArrowLeft, PlusCircle, Pencil, Upload, Loader2, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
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


export default function AdminProductsPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  
  const productsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'products'));
  }, [firestore]);

  const { data: products, isLoading } = useCollection<Product>(productsQuery);

  const [isDeleting, startDeleteTransition] = useTransition();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const openDeleteDialog = (product: Product) => {
    setProductToDelete(product);
    setDialogOpen(true);
  };

  const handleDeleteProduct = () => {
    if (!productToDelete || !firestore) return;

    startDeleteTransition(async () => {
      const productRef = doc(firestore, 'products', productToDelete.id);
      try {
        await deleteDoc(productRef);
        toast({
          title: 'Product Deleted',
          description: `"${productToDelete.name}" has been removed.`,
        });
        // The real-time listener from useCollection will handle the UI update.
      } catch (err: any) {
        const permissionError = new FirestorePermissionError({
            path: productRef.path,
            operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
        
        toast({
          variant: 'destructive',
          title: 'Error Deleting Product',
          description: err.message || 'An unknown error occurred. You may not have permission.',
        });
      } finally {
        setDialogOpen(false);
        setProductToDelete(null);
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
        <header className="mb-8 flex items-center justify-between">
          <div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Product Management</h1>
              <p className="text-muted-foreground">Manage all products in your store.</p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline">
                <Link href="/admin/products/import">
                    <Upload className="mr-2 h-4 w-4" />
                    Import Products
                </Link>
            </Button>
            <Button asChild>
                <Link href="/admin/products/add">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Add Product
                </Link>
            </Button>
          </div>
        </header>
        
        <Card>
          <CardHeader>
            <CardTitle>All Products</CardTitle>
            <CardDescription>{isLoading ? 'Loading products...' : `${products?.length || 0} products found.`}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[80px]">Image</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Availability</TableHead>
                    <TableHead className="text-right">Price</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-24 text-center">
                        <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                      </TableCell>
                    </TableRow>
                  ) : products && products.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>
                          <Image src={product.images[0]} alt={product.name} width={40} height={40} className="rounded-md object-contain" data-ai-hint="product image" />
                      </TableCell>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell>{product.category}</TableCell>
                      <TableCell>
                          <Badge variant={
                              product.availability === 'Available' ? 'secondary' :
                              product.availability === 'Out of Stock' ? 'destructive' :
                              'default'
                          }>{product.availability}</Badge>
                      </TableCell>
                      <TableCell className="text-right">{formatGHS(product.price, product.currency)}</TableCell>
                      <TableCell className="text-right">
                          <div className="flex gap-2 justify-end">
                            <Button asChild variant="outline" size="sm">
                                <Link href={`/admin/products/edit/${product.id}`}>
                                    <Pencil className="mr-2 h-3 w-3" />
                                    Edit
                                </Link>
                            </Button>
                             <Button variant="destructive" size="sm" onClick={() => openDeleteDialog(product)}>
                                <Trash2 className="mr-2 h-3 w-3" />
                                Delete
                            </Button>
                          </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>

       <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              {productToDelete && `This action will permanently delete the product "${productToDelete.name}". This cannot be undone.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteProduct} disabled={isDeleting} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete Product
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

    </AdminAuthGuard>
  );
}
