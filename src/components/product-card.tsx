
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Product } from '@/lib/types';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { formatGHS } from '@/lib/currency';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Tag, Coins } from 'lucide-react';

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
        <div className="absolute top-2 left-2 flex flex-col gap-1 items-start z-10">
          <Badge 
              className={cn(
                  product.availability === 'Available' ? 'bg-green-600 text-white' :
                  product.availability === 'Out of Stock' ? 'bg-destructive text-destructive-foreground' :
                  'bg-blue-600 text-white'
              )}
          >
              {product.availability}
          </Badge>
          <Badge className="bg-amber-500 text-slate-950 font-bold border-none shadow-sm flex items-center gap-1 text-[10px]">
            <Coins className="w-3 h-3" />
            Offer Accepted
          </Badge>
        </div>
      </div>
      <CardContent className="p-4 flex-grow">
        <h3 className="font-headline text-base md:text-lg font-semibold leading-snug mb-1">
          <Link href={`/products/${product.id}`} className="hover:text-primary transition-colors line-clamp-1">
            {product.name}
          </Link>
        </h3>
        <p className="text-xs md:text-sm text-muted-foreground line-clamp-2 leading-relaxed">{product.description}</p>
      </CardContent>
      <CardFooter className="p-4 pt-0 flex flex-col items-stretch gap-3">
        <div className="text-center bg-muted/30 py-2 rounded-lg border border-border/40">
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Price</p>
          <p className="text-base md:text-lg font-extrabold text-foreground font-headline mt-0.5">{formatGHS(product.price, product.currency)}</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button asChild size="sm" variant="outline" className="w-full h-9 px-2 text-xs font-semibold hover:border-primary hover:text-primary transition-colors">
            <Link href={`/products/${product.id}#make-an-offer`} className="flex items-center justify-center gap-1.5 whitespace-nowrap">
              <Tag className="w-3.5 h-3.5 shrink-0 text-primary" />
              <span>Make Offer</span>
            </Link>
          </Button>
          <Button asChild size="sm" className="w-full h-9 px-2 text-xs font-semibold bg-primary hover:bg-blue-700 text-white shadow-xs transition-colors">
            <Link href={`/products/${product.id}`} className="flex items-center justify-center whitespace-nowrap">
              <span>View Details</span>
            </Link>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}

