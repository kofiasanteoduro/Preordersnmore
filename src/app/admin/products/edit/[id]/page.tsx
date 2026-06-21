'use client';

import { notFound, useParams } from 'next/navigation';
import { EditProductForm } from './edit-form';
import { AdminAuthGuard } from '@/components/admin-auth-guard';
import { useEffect, useMemo } from 'react';
import type { Product } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';


export default function EditProductPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const firestore = useFirestore();
  
  const productRef = useMemoFirebase(() => {
    if (!firestore || !id) return null;
    return doc(firestore, 'products', id);
  }, [firestore, id]);

  const { data: product, isLoading, error } = useDoc<Product>(productRef);

  useEffect(() => {
    // If loading is finished, and there's either an error or no product, then show a 404 page.
    if (!isLoading && (error || !product)) {
      notFound();
    }
  }, [isLoading, error, product]);


  if (isLoading || !product) {
    return (
      <AdminAuthGuard>
        <div className="container mx-auto flex h-full items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </AdminAuthGuard>
    )
  }

  // We pass the product data to a Client Component that handles user interactions
  return (
    <AdminAuthGuard>
      {product && <EditProductForm product={product} />}
    </AdminAuthGuard>
  );
}
