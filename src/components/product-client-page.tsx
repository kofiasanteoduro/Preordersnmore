
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Check, ShoppingCart, Building, PackageX, Tag, Loader2, ThumbsUp, ThumbsDown, Coins, Sparkles, History } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useCart } from '@/hooks/use-cart';
import { useToast } from '@/hooks/use-toast';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { formatGHS } from '@/lib/currency';
import type { Product, Offer } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, doc, setDoc } from 'firebase/firestore';
import { Input } from '@/components/ui/input';

interface ProductClientPageProps {
  product: Product;
}

export function ProductClientPage({ product }: ProductClientPageProps) {
  const { cart, addToCart } = useCart();
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const [offeredPrice, setOfferedPrice] = useState<string>('');
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [offerResult, setOfferResult] = useState<{
    status: 'Accepted' | 'Rejected';
    price: number;
  } | null>(null);

  // Load previous offers for this product by this user
  const offersQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(
      collection(firestore, 'offers'),
      where('userId', '==', user.uid)
    );
  }, [firestore, user]);

  const { data: allUserOffers } = useCollection<Offer>(offersQuery);
  const previousOffers = (allUserOffers || [])
    .filter((o) => o.productId === product.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Find if there is an accepted offer for this product to display custom addToCart or custom badge
  const acceptedOffer = previousOffers.find((o) => o.status === 'Accepted');
  const activePrice = acceptedOffer ? acceptedOffer.offeredPrice : product.price;

  const isInCart = cart.some((item) => item.product.id === product.id);

  const handleAddToCart = () => {
    // If we have an accepted offer, add the product with the negotiated customPrice override!
    const productToAdd = acceptedOffer 
      ? { ...product, customPrice: acceptedOffer.offeredPrice } 
      : product;

    addToCart(productToAdd);
    toast({
      title: "Added to Cart!",
      description: `${product.name} has been added to your cart at ${formatGHS(activePrice, product.currency)}.`,
      action: (
        <Button asChild variant="secondary" size="sm">
          <Link href="/cart">View Cart</Link>
        </Button>
      ),
    });
  };

  const handleOfferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore || !user) {
      toast({
        variant: "destructive",
        title: "Authentication Required",
        description: "Please sign in to submit a price offer.",
      });
      return;
    }

    const priceNum = parseFloat(offeredPrice);
    if (isNaN(priceNum) || priceNum <= 0) {
      toast({
        variant: "destructive",
        title: "Invalid Price",
        description: "Please enter a valid positive price.",
      });
      return;
    }

    if (priceNum >= product.price) {
      toast({
        variant: "destructive",
        title: "Invalid Offer",
        description: `Your offered price must be lower than the current price of ${formatGHS(product.price, product.currency)}.`,
      });
      return;
    }

    setIsChecking(true);
    setOfferResult(null);

    // Calculate auto-acceptance threshold (minimum offer price or default 70% of list price)
    const minOfferThreshold = (product.minOfferPrice && product.minOfferPrice > 0) 
      ? product.minOfferPrice 
      : Math.round(product.price * 0.7);

    // Simulate auto-checker latency
    setTimeout(async () => {
      try {
        const isAccepted = priceNum >= minOfferThreshold;
        const offerId = doc(collection(firestore, 'offers')).id;

        const offerData: Offer = {
          id: offerId,
          productId: product.id,
          productName: product.name,
          productPrice: product.price,
          currency: product.currency,
          customerName: user.displayName || user.email?.split('@')[0] || 'Customer',
          customerEmail: user.email || '',
          userId: user.uid,
          offeredPrice: priceNum,
          status: isAccepted ? 'Accepted' : 'Rejected',
          createdAt: new Date().toISOString(),
        };

        await setDoc(doc(firestore, 'offers', offerId), offerData);

        setOfferResult({
          status: isAccepted ? 'Accepted' : 'Rejected',
          price: priceNum,
        });

        if (isAccepted) {
          toast({
            title: "Offer Accepted! 🎉",
            description: `Congratulations! Your offer of ${formatGHS(priceNum, product.currency)} has been accepted.`,
          });
        } else {
          toast({
            variant: "destructive",
            title: "Offer Rejected",
            description: `Sorry, your offer of ${formatGHS(priceNum, product.currency)} was rejected.`,
          });
        }
      } catch (err: any) {
        console.error("Error submitting offer:", err);
        toast({
          variant: "destructive",
          title: "Error",
          description: err.message || "Could not submit offer to the database.",
        });
      } finally {
        setIsChecking(false);
      }
    }, 1500);
  };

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
          
          <h1 className="font-headline text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">{product.name}</h1>
          
          {product.brand && (
            <div className="text-sm md:text-base text-muted-foreground inline-flex items-center gap-2 mt-2 font-medium">
              <Building className="w-4 h-4" />
              <span>{product.brand}</span>
            </div>
          )}

          <div className="flex flex-wrap items-end gap-6 my-6">
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">
                {acceptedOffer ? "Your Negotiated Price" : "Price"}
              </p>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-3xl md:text-4xl font-extrabold text-foreground font-headline">
                  {formatGHS(activePrice, product.currency)}
                </p>
                {acceptedOffer && (
                  <Badge className="bg-green-600 text-white flex items-center gap-1 animate-pulse">
                    <Sparkles className="w-3 h-3" />
                    Offer Accepted (-{Math.round(((product.price - activePrice) / product.price) * 100)}%)
                  </Badge>
                )}
              </div>
              {acceptedOffer && (
                <p className="text-xs text-muted-foreground mt-1 line-through">
                  Original: {formatGHS(product.price, product.currency)}
                </p>
              )}
              <a href="#make-an-offer" className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-300/60 dark:border-amber-800 px-2.5 py-1 rounded-full mt-2.5 transition-colors">
                <Coins className="w-3.5 h-3.5 text-amber-600" />
                ⚡ Negotiate Price / Make an Offer
              </a>
            </div>
             <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">Bulk Price (&gt;{product.bulkQuantityThreshold - 1} pieces)</p>
              <p className="text-2xl md:text-3xl font-extrabold text-primary font-headline mt-1">{formatGHS(product.priceBulk, product.currency)}</p>
            </div>
          </div>
          
          <Card className="my-6 border bg-card/50 shadow-sm">
            <CardContent className="p-6">
              <p className="text-sm md:text-base text-muted-foreground leading-relaxed">{product.longDescription}</p>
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

          {/* Make an Offer Section - Always available for every product */}
          <Card id="make-an-offer" className="mt-8 border-2 border-amber-500/20 bg-amber-500/5 shadow-md overflow-hidden scroll-mt-20">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-full bg-amber-500 text-slate-950 font-bold">
                  <Coins className="w-5 h-5" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold font-headline text-foreground">Make a Price Offer</CardTitle>
                  <CardDescription>
                    Have a target price in mind? Submit your offer in Ghana Cedis (GH₵) and see if you can receive a discount.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {!user ? (
                <div className="bg-background/90 p-4 rounded-lg border border-amber-200 dark:border-amber-900 text-center text-sm text-muted-foreground">
                  <p className="mb-2 font-medium">You must be logged in to negotiate prices and submit custom offers.</p>
                  <Button size="sm" asChild variant="outline" className="border-amber-500/40 hover:bg-amber-500/10">
                    <Link href={`/login?redirect=/products/${product.id}`}>
                      Log In / Register
                    </Link>
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleOfferSubmit} className="space-y-3">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input
                        type="number"
                        step="0.01"
                        placeholder={`Enter your offer in GH₵ (less than ${formatGHS(product.price, product.currency)})`}
                        value={offeredPrice}
                        onChange={(e) => setOfferedPrice(e.target.value)}
                        disabled={isChecking}
                        className="pr-16 bg-background"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-extrabold text-amber-600 bg-amber-100 dark:bg-amber-900/60 px-1.5 py-0.5 rounded">
                        GH₵
                      </span>
                    </div>
                    <Button type="submit" disabled={isChecking || !offeredPrice} className="shrink-0 bg-amber-600 hover:bg-amber-700 text-white font-bold">
                      {isChecking ? (
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      ) : (
                        <Tag className="w-4 h-4 mr-2" />
                      )}
                      Submit Offer
                    </Button>
                  </div>

                  {/* Result Alerts */}
                  {isChecking && (
                    <div className="text-xs text-amber-700 dark:text-amber-400 font-semibold flex items-center gap-2 animate-pulse pl-1">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-600" />
                      Auto-checker evaluating offer in real-time... Please wait.
                    </div>
                  )}

                  {offerResult && (
                    <div className={cn(
                      "p-4 rounded-lg border text-sm flex gap-3 items-start",
                      offerResult.status === 'Accepted' 
                        ? "bg-green-500/10 border-green-500/30 text-green-700 dark:text-green-400"
                        : "bg-destructive/10 border-destructive/30 text-destructive"
                    )}>
                      {offerResult.status === 'Accepted' ? (
                        <>
                          <ThumbsUp className="w-5 h-5 shrink-0 mt-0.5 text-green-600" />
                          <div>
                            <p className="font-bold text-green-600 text-base">Offer Approved! 🎉</p>
                            <p className="text-xs mt-1 leading-relaxed">
                              Your offer of <strong>{formatGHS(offerResult.price, product.currency)}</strong> was accepted! Click <strong>"Add to Cart"</strong> above to checkout with your custom price.
                            </p>
                          </div>
                        </>
                      ) : (
                        <>
                          <ThumbsDown className="w-5 h-5 shrink-0 mt-0.5 text-destructive" />
                          <div>
                            <p className="font-bold text-destructive text-base">Offer Declined</p>
                            <p className="text-xs mt-1 leading-relaxed">
                              Your offer of <strong>{formatGHS(offerResult.price, product.currency)}</strong> was too low for our automated threshold. Try entering a slightly higher offer!
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                </form>
              )}

              {/* Offer History */}
              {user && previousOffers.length > 0 && (
                <div className="border-t pt-4 mt-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    <History className="w-3.5 h-3.5 text-amber-600" />
                    <span>Your Previous Offers on This Item</span>
                  </div>
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {previousOffers.map((offer) => (
                      <div key={offer.id} className="flex items-center justify-between p-2 rounded-md bg-background border text-xs">
                        <div className="flex flex-col">
                          <span className="font-bold text-foreground">{formatGHS(offer.offeredPrice, offer.currency)}</span>
                          <span className="text-muted-foreground font-mono text-[10px]">
                            {new Date(offer.createdAt).toLocaleDateString()} at {new Date(offer.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <Badge className={cn(
                          "text-[10px] px-2 py-0.5 font-bold",
                          offer.status === 'Accepted' ? 'bg-green-600 text-white' : 'bg-destructive text-destructive-foreground'
                        )}>
                          {offer.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
