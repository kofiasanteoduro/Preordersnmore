
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Check, ShoppingCart, Building, PackageX } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useCart } from '@/hooks/use-cart';
import { useToast } from '@/hooks/use-toast';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { formatGHS } from '@/lib/currency';
import type { Product } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ProductClientPageProps {
  product: Product;
}

export function ProductClientPage({ product }: ProductClientPageProps) {
  const { cart, addToCart } = useCart();
  const { toast } = useToast();

  const isInCart = cart.some((item) => item.product.id === product.id);

  const handleAddToCart = () => {
    addToCart(product);
    toast({
      title: "Added to Cart!",
      description: `${product.name} has been added to your cart.`,
      action: (
        <Button asChild variant="secondary" size="sm">
          <Link href="/cart">View Cart</Link>
        </Button>
      ),
    })
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <Link href="/products" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" />
        Back to Products
      </Link>
      <div className="grid md:grid-cols-5 gap-8 lg:gap-12">
        <div className="md:col-span-3">
          <Carousel className="w-full">
            <CarouselContent>
              {product.images.map((img, index) => (
                <CarouselItem key={index}>
                    <div className="aspect-square overflow-hidden rounded-lg border relative">
                    <Image
                        src={img}
                        alt={`${product.name} image ${index + 1}`}
                        fill
                        className="w-full h-full object-contain"
                        data-ai-hint="product image"
                    />
                    </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            {product.images.length > 1 && (
            <>
                <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 " />
                <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 " />
            </>
            )}
          </Carousel>
        </div>
        <div className="md:col-span-2">
           <Badge 
              className={cn(
                  "mb-2",
                  product.availability === 'Available' ? 'bg-green-600 text-white' :
                  product.availability === 'Out of Stock' ? 'bg-destructive text-destructive-foreground' :
                  'bg-blue-600 text-white'
              )}
          >
              {product.availability}
          </Badge>
          
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{product.name}</h1>
          
          {product.brand && (
            <div className="text-lg text-muted-foreground inline-flex items-center gap-2 mt-2">
              <Building className="w-5 h-5" />
              <span>{product.brand}</span>
            </div>
          )}

          <div className="flex items-end gap-6 my-4">
            <div>
              <p className="text-sm text-muted-foreground">Price</p>
              <p className="text-3xl font-bold">{formatGHS(product.price, product.currency)}</p>
            </div>
             <div>
              <p className="text-sm text-muted-foreground">Bulk Price (&gt;{product.bulkQuantityThreshold - 1} pieces)</p>
              <p className="text-2xl font-semibold text-primary">{formatGHS(product.priceBulk, product.currency)}</p>
            </div>
          </div>
          
          <Card className="my-6">
            <CardContent className="p-6">
              <p className="text-foreground">{product.longDescription}</p>
            </CardContent>
          </Card>
          
          {product.availability === 'Out of Stock' ? (
             <Button size="lg" className="w-full" disabled>
                <PackageX className="mr-2 h-4 w-4" />
                Out of Stock
            </Button>
          ) : isInCart ? (
            <Button size="lg" className="w-full" variant="secondary" asChild>
              <Link href="/cart">
                <Check className="mr-2 h-4 w-4" />
                View Cart
              </Link>
            </Button>
          ) : (
            <Button size="lg" className="w-full" onClick={handleAddToCart}>
              <ShoppingCart className="mr-2 h-4 w-4" />
              Add to Cart
            </Button>
          )}

          {product.availability === 'Pre-order' && (
            <p className="text-xs text-muted-foreground mt-2 text-center">Shipping invoices will be sent once the product has been shipped.</p>
          )}
        </div>
      </div>
    </div>
  );
}
