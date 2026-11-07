'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Laptop, 
  Smartphone, 
  Shirt, 
  ShoppingBag, 
  Truck, 
  ShieldCheck, 
  ShieldAlert, 
  ArrowRight,
  Sparkles,
  ChevronRight,
  Pencil,
  Check,
  X,
  RotateCcw
} from 'lucide-react';
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase';
import { collection, query, limit } from 'firebase/firestore';
import type { Product, FeaturedDeal } from '@/lib/types';
import { formatGHS } from '@/lib/currency';
import { useToast } from '@/hooks/use-toast';
import { ADMIN_EMAIL } from '@/lib/config';

const DEFAULT_FEATURED_DEALS = [
  {
    id: 'deal-tv',
    title: '4K Ultra TV',
    subtitle: '55 Inch Smart Display',
    badgeText: 'Now GH₵ 4,999',
    badgeStyle: 'bg-primary text-white',
    image: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=600&q=80',
    dealPrice: 4999,
    originalPrice: 6500,
    link: '/products',
  },
  {
    id: 'deal-headphones',
    title: 'Wireless Headphones',
    subtitle: 'Noise Cancelling',
    badgeText: '50% OFF',
    badgeStyle: 'bg-orange-500 hover:bg-orange-600 text-white',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
    dealPrice: 850,
    originalPrice: 1700,
    link: '/products',
  },
  {
    id: 'deal-backpack',
    title: 'Stylish Backpack',
    subtitle: 'Waterproof Travel Bag',
    badgeText: 'Only GH₵ 399',
    badgeStyle: 'bg-slate-900 text-white font-bold',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80',
    dealPrice: 399,
    originalPrice: 550,
    link: '/products',
  },
  {
    id: 'deal-hoodie',
    title: 'Casual Hoodie',
    subtitle: 'Pure Cotton Fleece',
    badgeText: 'Save GH₵ 200',
    badgeStyle: 'bg-blue-600 hover:bg-blue-700 text-white',
    image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=600&q=80',
    dealPrice: 450,
    originalPrice: 650,
    link: '/products',
  },
];

const DEFAULT_HERO_DESCRIPTION = 'Discover the latest gadgets and trendiest styles all in one place.';

export default function Home() {
  const firestore = useFirestore();
  const { user } = useUser();
  const isAdmin = user?.email === ADMIN_EMAIL;
  const { toast } = useToast();

  // Inline editable paragraph state
  const [heroDescription, setHeroDescription] = useState(DEFAULT_HERO_DESCRIPTION);
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [tempDescription, setTempDescription] = useState(DEFAULT_HERO_DESCRIPTION);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Load saved paragraph text from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('angebote_hero_description');
      if (saved && saved.trim()) {
        setHeroDescription(saved);
        setTempDescription(saved);
      }
    } catch {
      // Ignore localStorage access restrictions if any
    }
  }, []);

  // Auto-focus textarea when entering edit mode
  useEffect(() => {
    if (isEditingDescription && textareaRef.current) {
      textareaRef.current.focus();
      const length = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(length, length);
    }
  }, [isEditingDescription]);

  const handleSaveDescription = () => {
    const trimmed = tempDescription.trim();
    if (!trimmed) {
      toast({
        title: "Text Required",
        description: "Paragraph content cannot be empty.",
        variant: "destructive",
      });
      return;
    }
    setHeroDescription(trimmed);
    setIsEditingDescription(false);
    try {
      localStorage.setItem('angebote_hero_description', trimmed);
    } catch {}

    toast({
      title: "Content Updated",
      description: "Hero paragraph text updated successfully.",
    });
  };

  const handleCancelDescription = () => {
    setTempDescription(heroDescription);
    setIsEditingDescription(false);
  };

  const handleResetDescription = () => {
    setTempDescription(DEFAULT_HERO_DESCRIPTION);
    setHeroDescription(DEFAULT_HERO_DESCRIPTION);
    setIsEditingDescription(false);
    try {
      localStorage.removeItem('angebote_hero_description');
    } catch {}
    toast({
      title: "Reset to Default",
      description: "Hero description restored to default content.",
    });
  };

  // Fetch real products from Firestore as fallback or enhancement
  const productsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'products'), limit(8));
  }, [firestore]);

  const { data: dbProducts } = useCollection<Product>(productsQuery);

  // Fetch featured deals from Firestore
  const dealsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'featuredDeals'), limit(8));
  }, [firestore]);

  const { data: dbDeals } = useCollection<FeaturedDeal>(dealsQuery);

  const activeDeals = (dbDeals && dbDeals.length > 0) ? dbDeals : DEFAULT_FEATURED_DEALS;

  return (
    <div className="container mx-auto px-4 py-6 md:py-10 space-y-10 md:space-y-14">
      {/* 1. HERO BANNER SECTION */}
      <section id="hero-section" className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-blue-50/90 via-sky-50/80 to-blue-100/70 dark:from-slate-800 dark:to-slate-900 p-8 sm:p-12 lg:p-16 border border-slate-200/60 shadow-sm">
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          {/* Left Text Column */}
          <div id="hero-content-col" className="lg:col-span-6 space-y-6 text-left">
            <h1 className="font-headline text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              Best Deals on <br className="hidden sm:inline" />
              Electronics & Fashion
            </h1>

            {/* Inline Editable Paragraph Section */}
            <div id="hero-paragraph-container" className="max-w-lg">
              {!isEditingDescription ? (
                <div
                  id="hero-paragraph-display"
                  onClick={() => {
                    setTempDescription(heroDescription);
                    setIsEditingDescription(true);
                  }}
                  className="group/editable relative p-2.5 -m-2.5 rounded-xl transition-all duration-200 cursor-pointer border border-transparent hover:border-slate-300/80 dark:hover:border-slate-700/80 hover:bg-white/60 dark:hover:bg-slate-800/60 hover:shadow-xs"
                  title="Click to edit paragraph inline"
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setTempDescription(heroDescription);
                      setIsEditingDescription(true);
                    }
                  }}
                >
                  <p 
                    id="hero-paragraph-text"
                    className="text-slate-600 dark:text-slate-300 text-base sm:text-lg md:text-xl font-normal leading-relaxed pr-8"
                  >
                    {heroDescription}
                  </p>
                  
                  {/* Subtle hover edit affordance */}
                  <span 
                    id="hero-paragraph-edit-badge"
                    className="absolute right-2 top-2 opacity-0 group-hover/editable:opacity-100 focus:opacity-100 transition-opacity duration-150 inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-md bg-white/95 dark:bg-slate-900/95 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-xs"
                  >
                    <Pencil className="w-3 h-3 text-primary" />
                    Edit
                  </span>
                </div>
              ) : (
                <div 
                  id="hero-paragraph-editor"
                  className="bg-white dark:bg-slate-900 border-2 border-primary/70 rounded-xl p-3 shadow-md space-y-3 transition-all"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-1.5">
                    <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                      <Pencil className="w-3.5 h-3.5" />
                      Inline Paragraph Editor
                    </span>
                    <span className="text-[11px] text-muted-foreground hidden sm:inline">
                      <kbd className="px-1 py-0.5 rounded bg-muted font-mono text-[10px]">Ctrl</kbd>+<kbd className="px-1 py-0.5 rounded bg-muted font-mono text-[10px]">Enter</kbd> to save
                    </span>
                  </div>

                  <textarea
                    id="hero-paragraph-input"
                    ref={textareaRef}
                    rows={3}
                    value={tempDescription}
                    onChange={(e) => setTempDescription(e.target.value)}
                    onKeyDown={(e) => {
                      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                        e.preventDefault();
                        handleSaveDescription();
                      } else if (e.key === 'Escape') {
                        e.preventDefault();
                        handleCancelDescription();
                      }
                    }}
                    placeholder="Enter hero paragraph content..."
                    className="w-full bg-transparent text-slate-800 dark:text-slate-100 text-base sm:text-lg font-normal leading-relaxed focus:outline-none resize-none"
                  />

                  <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
                    <Button
                      id="reset-hero-paragraph-btn"
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleResetDescription}
                      className="text-xs text-muted-foreground hover:text-foreground h-8 px-2"
                      title="Restore original text"
                    >
                      <RotateCcw className="w-3 h-3 mr-1" />
                      Reset
                    </Button>

                    <div className="flex items-center gap-2">
                      <Button
                        id="cancel-hero-paragraph-btn"
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleCancelDescription}
                        className="h-8 text-xs font-semibold"
                      >
                        <X className="w-3.5 h-3.5 mr-1" />
                        Cancel
                      </Button>
                      <Button
                        id="save-hero-paragraph-btn"
                        type="button"
                        size="sm"
                        onClick={handleSaveDescription}
                        className="h-8 text-xs font-bold bg-primary hover:bg-primary/90 text-white"
                      >
                        <Check className="w-3.5 h-3.5 mr-1" />
                        Save
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2">
              <Button asChild size="lg" className="bg-primary hover:bg-blue-700 text-white font-semibold text-base px-8 py-6 rounded-lg shadow-md hover:shadow-lg transition-all">
                <Link href="/products">
                  Shop Now
                </Link>
              </Button>
            </div>
          </div>

          {/* Right Hero Collage Image */}
          <div id="hero-media-col" className="lg:col-span-6 relative flex justify-center lg:justify-end">
            <div className="relative w-full max-w-lg aspect-[4/3] rounded-2xl overflow-hidden shadow-md">
              <Image
                src="https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=1000&q=80"
                alt="Electronics & Fashion Deals"
                fill
                priority
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORY QUICK NAV PILLS */}
      <section>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          <Link href="/products#electronics" className="group bg-slate-100/90 hover:bg-blue-50/90 dark:bg-slate-800/80 p-4 rounded-xl flex items-center justify-center gap-3 transition-all border border-slate-200/60 shadow-xs hover:shadow-sm">
            <div className="p-2.5 rounded-lg bg-primary text-white group-hover:scale-105 transition-transform">
              <Laptop className="w-5 h-5" />
            </div>
            <span className="font-bold text-slate-800 dark:text-slate-100 text-base">Laptops</span>
          </Link>

          <Link href="/products#gadgets" className="group bg-slate-100/90 hover:bg-blue-50/90 dark:bg-slate-800/80 p-4 rounded-xl flex items-center justify-center gap-3 transition-all border border-slate-200/60 shadow-xs hover:shadow-sm">
            <div className="p-2.5 rounded-lg bg-primary text-white group-hover:scale-105 transition-transform">
              <Smartphone className="w-5 h-5" />
            </div>
            <span className="font-bold text-slate-800 dark:text-slate-100 text-base">Smartphones</span>
          </Link>

          <Link href="/products#fashion" className="group bg-slate-100/90 hover:bg-blue-50/90 dark:bg-slate-800/80 p-4 rounded-xl flex items-center justify-center gap-3 transition-all border border-slate-200/60 shadow-xs hover:shadow-sm">
            <div className="p-2.5 rounded-lg bg-primary text-white group-hover:scale-105 transition-transform">
              <Shirt className="w-5 h-5" />
            </div>
            <span className="font-bold text-slate-800 dark:text-slate-100 text-base">Clothing</span>
          </Link>

          <Link href="/products" className="group bg-slate-100/90 hover:bg-blue-50/90 dark:bg-slate-800/80 p-4 rounded-xl flex items-center justify-center gap-3 transition-all border border-slate-200/60 shadow-xs hover:shadow-sm">
            <div className="p-2.5 rounded-lg bg-primary text-white group-hover:scale-105 transition-transform">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <span className="font-bold text-slate-800 dark:text-slate-100 text-base">Accessories</span>
          </Link>
        </div>
      </section>

      {/* 3. FEATURED DEALS GRID */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between pb-2 border-b border-slate-200/80 gap-3">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white font-headline tracking-tight">
              Featured Deals
            </h2>
            {isAdmin && (
              <Button asChild size="sm" variant="outline" className="h-7 text-xs border-primary/40 text-primary hover:bg-primary hover:text-white gap-1 font-semibold">
                <Link href="/admin/featured-deals">
                  <Pencil className="w-3 h-3" />
                  Modify Deals
                </Link>
              </Button>
            )}
          </div>
          <div className="flex items-center gap-4">
            <Link 
              href="/admin/featured-deals" 
              className="text-xs text-muted-foreground hover:text-primary hidden sm:inline-flex items-center gap-1 font-medium transition-colors"
            >
              <Pencil className="w-3 h-3" />
              Manage Featured Deals
            </Link>
            <Link href="/products" className="text-sm font-semibold text-primary hover:underline flex items-center gap-1">
              See All Offers <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {activeDeals.map((deal) => (
            <Card key={deal.id} className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/50 dark:bg-slate-800/50 hover:bg-white hover:shadow-md transition-all flex flex-col justify-between">
              {isAdmin && (
                <Link
                  href="/admin/featured-deals"
                  title="Modify this deal in Admin"
                  className="absolute top-3 left-3 z-20 bg-white/90 dark:bg-slate-900/90 hover:bg-primary hover:text-white text-slate-700 dark:text-slate-200 p-1.5 rounded-full shadow-xs border border-slate-200/80 dark:border-slate-700 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                >
                  <Pencil className="w-3 h-3" />
                </Link>
              )}
              <div className="relative p-4 flex flex-col items-center">
                {/* Badge top right */}
                <Badge className={`absolute top-4 right-4 z-10 font-bold px-3 py-1 rounded-full text-xs shadow-sm ${deal.badgeStyle || 'bg-primary text-white'}`}>
                  {deal.badgeText}
                </Badge>

                {/* Product Image */}
                <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-white mb-4">
                  <Image
                    src={deal.image}
                    alt={deal.title}
                    fill
                    className="object-cover object-center group-hover:scale-105 transition-transform duration-300"
                  />
                </div>

                {/* Info Text */}
                <div className="text-center w-full space-y-1 my-2">
                  <h3 className="font-bold text-slate-900 dark:text-white text-lg font-headline">
                    {deal.title}
                  </h3>
                  {deal.dealPrice && (
                    <p className="text-base font-extrabold text-primary font-headline">
                      {formatGHS(deal.dealPrice, deal.currency || 'GHS')}
                      {deal.originalPrice && (
                        <span className="text-xs text-slate-400 line-through font-normal ml-2">
                          {formatGHS(deal.originalPrice, deal.currency || 'GHS')}
                        </span>
                      )}
                    </p>
                  )}
                </div>
              </div>

              {/* Bottom CTA Button */}
              <div className="p-4 pt-0">
                <Button asChild className="w-full bg-primary hover:bg-blue-700 text-white font-semibold rounded-lg shadow-xs">
                  <Link href={deal.link || '/products'}>
                    Shop Now
                  </Link>
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* 4. REAL CATALOG PREVIEW SECTION (If products exist in database) */}
      {dbProducts && dbProducts.length > 0 && (
        <section className="space-y-6 pt-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-200/80">
            <div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white font-headline tracking-tight">
                Pre-Orders & Trending Catalog
              </h2>
              <p className="text-sm text-slate-500">
                Browse our full inventory with automated price negotiation enabled.
              </p>
            </div>
            <Link href="/products" className="text-sm font-semibold text-primary hover:underline flex items-center gap-1">
              Browse Full Shop <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {dbProducts.slice(0, 4).map((product) => (
              <Card key={product.id} className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:bg-slate-800 hover:shadow-md transition-all flex flex-col justify-between">
                <div className="p-4 space-y-3">
                  <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-slate-100">
                    <Image
                      src={product.images[0] || 'https://picsum.photos/seed/product/400/400'}
                      alt={product.name}
                      fill
                      className="object-cover"
                    />
                    <Badge className="absolute top-2 left-2 bg-primary text-white font-semibold">
                      {product.availability}
                    </Badge>
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-base line-clamp-1">
                      {product.name}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">
                      {product.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <div>
                      <span className="text-xs text-slate-400 block uppercase font-medium">Price</span>
                      <span className="text-lg font-extrabold text-slate-900 dark:text-white font-headline">
                        {formatGHS(product.price, product.currency)}
                      </span>
                    </div>
                    {product.minOfferPrice && (
                      <Badge variant="outline" className="text-[10px] text-primary border-primary/40">
                        Offers Accepted
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="p-4 pt-0">
                  <Button asChild size="sm" className="w-full bg-primary hover:bg-blue-700 text-white font-semibold rounded-lg">
                    <Link href={`/products/${product.id}`}>
                      View Details
                    </Link>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* 5. VALUE PROPOSITION BAR (PRE-FOOTER) */}
      <section className="bg-slate-100/90 dark:bg-slate-800/90 rounded-2xl p-6 border border-slate-200/60 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x divide-slate-200 dark:divide-slate-700">
          {/* Pillar 1 */}
          <div className="flex items-center justify-center gap-3.5 pt-4 md:pt-0">
            <div className="p-3 rounded-full bg-primary text-white shrink-0 shadow-xs">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <p className="font-extrabold text-slate-900 dark:text-white text-base leading-tight">
                Free Shipping
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                On Orders Over GH₵ 500
              </p>
            </div>
          </div>

          {/* Pillar 2 */}
          <div className="flex items-center justify-center gap-3.5 pt-4 md:pt-0">
            <div className="p-3 rounded-full bg-primary text-white shrink-0 shadow-xs">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <p className="font-extrabold text-slate-900 dark:text-white text-base leading-tight">
                30-Day Return Guarantee
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                100% Satisfaction or Money Back
              </p>
            </div>
          </div>

          {/* Pillar 3 */}
          <div className="flex items-center justify-center gap-3.5 pt-4 md:pt-0">
            <div className="p-3 rounded-full bg-primary text-white shrink-0 shadow-xs">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <p className="font-extrabold text-slate-900 dark:text-white text-base leading-tight">
                Secure Checkout
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                Protected by 256-Bit SSL Encryption
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
