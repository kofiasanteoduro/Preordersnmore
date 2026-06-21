
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Product } from '@/lib/types';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { formatGHS } from '@/lib/currency';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Card className="flex flex-col h-full overflow-hidden transition-all duration-300 hover:shadow-lg group">
      <div className="relative">
        <Carousel className="w-full">
          <CarouselContent>
            {product.images.map((img, index) => (
              <CarouselItem key={index}>
                <Link href={`/products/${product.id}`} className="block">
                  <div className="overflow-hidden relative aspect-square">
                    <Image
                      src={img}
                      alt={`${product.name} image ${index + 1}`}
                      fill
                      className="object-contain w-full h-full transition-transform duration-300 group-hover:scale-105"
                      data-ai-hint="product image"
                    />
                  </div>
                </Link>
              </CarouselItem>
            ))}
          </CarouselContent>
          {product.images.length > 1 && (
            <>
              <CarouselPrevious className="absolute left-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity" />
              <CarouselNext className="absolute right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity" />
            </>
          )}
        </Carousel>
        <Badge 
            className={cn(
                "absolute top-2 left-2",
                product.availability === 'Available' ? 'bg-green-600 text-white' :
                product.availability === 'Out of Stock' ? 'bg-destructive text-destructive-foreground' :
                'bg-blue-600 text-white'
            )}
        >
            {product.availability}
        </Badge>
      </div>
      <CardContent className="p-4 flex-grow">
        <h3 className="text-lg font-semibold leading-tight mb-2">
          <Link href={`/products/${product.id}`} className="hover:text-primary transition-colors">
            {product.name}
          </Link>
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-2">{product.description}</p>
      </CardContent>
      <CardFooter className="p-4 flex flex-col items-stretch gap-2">
        <div className="text-center">
          <p className="text-xs text-muted-foreground">Price</p>
          <p className="text-lg font-bold text-foreground">{formatGHS(product.price, product.currency)}</p>
        </div>
        <Button asChild size="sm">
          <Link href={`/products/${product.id}`}>View Details</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
