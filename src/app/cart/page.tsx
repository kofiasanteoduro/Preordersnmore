
'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/hooks/use-cart';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Trash2, ShoppingCart, ArrowRight, TrendingDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { formatGHS } from '@/lib/currency';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, clearCart, getCartTotal, getItemPrice } = useCart();
  const { toast } = useToast();

  const handleRemoveItem = (productId: string) => {
    removeFromCart(productId);
    toast({
      title: 'Item Removed',
      description: 'The item has been removed from your cart.',
    });
  };

  const handleClearCart = () => {
    clearCart();
    toast({
      title: 'Cart Cleared',
      description: 'All items have been removed from your cart.',
    });
  };
  
  const handleQuantityChange = (productId: string, quantity: number) => {
    if (quantity > 0) {
        updateQuantity(productId, quantity);
    }
  };

  if (!cart || cart.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8 md:py-12 text-center">
        <ShoppingCart className="mx-auto h-16 w-16 text-muted-foreground" />
        <h1 className="mt-4 text-2xl font-semibold">Your Cart is Empty</h1>
        <p className="mt-2 text-muted-foreground">Looks like you haven't added any products yet.</p>
        <Button asChild className="mt-6">
          <Link href="/products">Browse Products</Link>
        </Button>
      </div>
    );
  }

  const cartTotalGhs = formatGHS(getCartTotal(), 'GHS');

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
       <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Your Cart</h1>
        <p className="text-muted-foreground">Review your items and proceed to checkout.</p>
      </header>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[100px] hidden md:table-cell">Image</TableHead>
                                <TableHead>Product</TableHead>
                                <TableHead className="text-center">Quantity</TableHead>
                                <TableHead className="text-right">Price</TableHead>
                                <TableHead className="w-[50px]"> </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {cart.map(({ product, quantity }) => {
                                const effectivePrice = getItemPrice(product, quantity);
                                const isBulk = effectivePrice === product.priceBulk;

                                return (
                                <TableRow key={product.id}>
                                    <TableCell className="hidden md:table-cell">
                                        <Image
                                            src={product.images[0]}
                                            alt={product.name}
                                            width={64}
                                            height={64}
                                            className="rounded-md object-cover"
                                            data-ai-hint="product image"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        <Link href={`/products/${product.id}`} className="font-semibold hover:text-primary">
                                            {product.name}
                                        </Link>
                                        <div className={cn(
                                                "text-sm text-muted-foreground", 
                                                isBulk && 'text-primary'
                                            )}>
                                            {formatGHS(effectivePrice, product.currency)} each
                                            {isBulk && <Badge variant="secondary" className="ml-2 text-primary border-primary/50">Bulk Price!</Badge>}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-center">
                                       <Input
                                            type="number"
                                            min="1"
                                            value={quantity}
                                            onChange={(e) => handleQuantityChange(product.id, parseInt(e.target.value))}
                                            className="w-20 mx-auto text-center"
                                        />
                                    </TableCell>
                                    <TableCell className="text-right font-semibold">
                                        {formatGHS(effectivePrice * quantity, product.currency)}
                                    </TableCell>
                                    <TableCell>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleRemoveItem(product.id)}
                                            aria-label="Remove item"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            )})}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
             <div className="mt-4 flex justify-end">
                <Button variant="outline" onClick={handleClearCart}>
                    <Trash2 className="mr-2 h-4 w-4" /> Clear Cart
                </Button>
            </div>
        </div>

        <div className="lg:col-span-1">
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{cartTotalGhs}</span>
                </div>
                 <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Shipping</span>
                    <span>Calculated later</span>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
                 <div className="flex justify-between text-lg font-bold w-full border-t pt-4">
                    <span>Pre-order Total</span>
                    <span>{cartTotalGhs}</span>
                </div>
                <Button asChild size="lg" className="w-full">
                    <Link href="/checkout">
                        Proceed to Checkout <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </Button>
                <p className="text-xs text-muted-foreground text-center">Shipping costs will be billed separately when items are ready to ship.</p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
