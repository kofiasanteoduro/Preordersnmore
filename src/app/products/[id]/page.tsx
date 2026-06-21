'use client';

import { notFound, useParams } from 'next/navigation';
import { ProductClientPage } from '@/components/product-client-page';
import { useEffect, useMemo } from 'react';
import type { Product } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';


export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const firestore = useFirestore();
  
  const productRef = useMemoFirebase(() => {
    if (!firestore || !id) return null;
    return doc(firestore, 'products', id);
  }, [firestore, id]);

  const { data: product, isLoading, error } = useDoc<Product>(productRef);

  useEffect(() => {
    // Only trigger notFound if loading is complete and we have an error or no product.
    if (!isLoading && (error || !product)) {
      notFound();
    }
  }, [isLoading, error, product]);


  if (isLoading || !product) {
     return (
        <div className="container mx-auto flex h-full items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    );
  }

  // We pass the product data to a Client Component that handles user interactions
  return <ProductClientPage product={product} />;
}
