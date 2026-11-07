'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ProductClientPage } from '@/components/product-client-page';
import type { Product } from '@/lib/types';
import { Loader2, PackageSearch, ArrowLeft } from 'lucide-react';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const firestore = useFirestore();
  
  const productRef = useMemoFirebase(() => {
    if (!firestore || !id) return null;
    return doc(firestore, 'products', id);
  }, [firestore, id]);

  const { data: product, isLoading, error } = useDoc<Product>(productRef);

  if (isLoading) {
    return (
      <div className="container mx-auto flex h-96 items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container mx-auto px-4 py-16 text-center space-y-4">
        <PackageSearch className="mx-auto h-16 w-16 text-muted-foreground" />
        <h1 className="text-2xl font-bold font-headline">Product Not Found</h1>
        <p className="text-muted-foreground max-w-md mx-auto text-sm">
          The product you are looking for does not exist or may have been removed.
        </p>
        <Button asChild variant="default" className="mt-4">
          <Link href="/products">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Products
          </Link>
        </Button>
      </div>
    );
  }

  return <ProductClientPage product={product} />;
}

