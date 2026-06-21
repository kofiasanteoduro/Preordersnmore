
'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CheckCircle2, Package, Copy, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';
import { useCart } from '@/hooks/use-cart';


export function ConfirmationPageContents() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const { clearCart } = useCart();

  useEffect(() => {
    // This runs when the user is redirected back from a successful payment.
    // We clear the cart and the checkout data from local storage.
    localStorage.removeItem('checkoutData');
    clearCart();
  }, [clearCart]);


  const handleCopy = () => {
    if (!orderId) return;
    navigator.clipboard.writeText(orderId).then(() => {
      setCopied(true);
      toast({
        title: 'Copied to clipboard!',
      });
      setTimeout(() => setCopied(false), 2500); // Reset icon after 2.5 seconds
    });
  };

  return (
    <Card className="max-w-lg w-full text-center">
      <CardHeader>
        <div className="mx-auto bg-green-100 dark:bg-green-900/50 rounded-full p-3 w-fit">
          <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
        </div>
        <CardTitle className="text-3xl mt-4">Thank you for your pre-order!</CardTitle>
        <CardDescription className="text-lg text-muted-foreground">
          Your order is confirmed. You'll receive an email when it's ready to ship. Shipping costs will be billed separately.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {orderId && (
          <div className="text-sm bg-muted/50 rounded-lg p-4">
            <p className="text-muted-foreground">Your Order ID is:</p>
            <div className="flex items-center justify-center gap-2 mt-1">
                <p className="font-mono text-lg font-semibold tracking-wider break-all">{orderId}</p>
                <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" onClick={handleCopy}>
                    {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                    <span className="sr-only">Copy Order ID</span>
                </Button>
            </div>
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          {orderId && (
            <Button asChild>
              <Link href={`/orders/${orderId}`}>
                <Package className="mr-2 h-4 w-4" />
                Track Your Order
              </Link>
            </Button>
          )}
          <Button asChild variant="outline">
            <Link href="/products">Continue Shopping</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
