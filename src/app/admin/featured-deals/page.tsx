'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowLeft, 
  Plus, 
  Pencil, 
  Trash2, 
  Loader2, 
  Sparkles, 
  Tag, 
  RefreshCw, 
  ExternalLink,
  CheckCircle2
} from 'lucide-react';
import { AdminAuthGuard } from '@/components/admin-auth-guard';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, setDoc, deleteDoc, query } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import type { FeaturedDeal } from '@/lib/types';
import { formatGHS } from '@/lib/currency';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

const BADGE_PRESETS = [
  { label: 'Primary Blue', style: 'bg-primary text-white' },
  { label: 'Hot Orange (50% OFF)', style: 'bg-orange-500 hover:bg-orange-600 text-white' },
  { label: 'Bold Dark Slate', style: 'bg-slate-900 text-white font-bold' },
  { label: 'Royal Blue (Save GH₵)', style: 'bg-blue-600 hover:bg-blue-700 text-white' },
  { label: 'Emerald Green', style: 'bg-emerald-600 hover:bg-emerald-700 text-white' },
  { label: 'Purple Accent', style: 'bg-purple-600 hover:bg-purple-700 text-white' },
  { label: 'Crimson Red', style: 'bg-red-600 hover:bg-red-700 text-white' },
];

const DEFAULT_DEALS: Omit<FeaturedDeal, 'id'>[] = [
  {
    title: '4K Ultra Smart TV',
    subtitle: '55 Inch Crystal Display',
    badgeText: 'Now GH₵ 4,999',
    badgeStyle: 'bg-primary text-white',
    dealPrice: 4999,
    originalPrice: 6500,
    currency: 'GHS',
    image: 'https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=600&q=80',
    link: '/products',
  },
  {
    title: 'Wireless Noise Cancelling Headphones',
    subtitle: 'High Definition Bass',
    badgeText: '50% OFF',
    badgeStyle: 'bg-orange-500 hover:bg-orange-600 text-white',
    dealPrice: 850,
    originalPrice: 1700,
    currency: 'GHS',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
    link: '/products',
  },
  {
    title: 'Waterproof Travel Backpack',
    subtitle: 'Ergonomic & Lightweight',
    badgeText: 'Only GH₵ 399',
    badgeStyle: 'bg-slate-900 text-white font-bold',
    dealPrice: 399,
    originalPrice: 550,
    currency: 'GHS',
    image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80',
    link: '/products',
  },
  {
    title: 'Unisex Casual Fleece Hoodie',
    subtitle: '100% Premium Cotton',
    badgeText: 'Save GH₵ 200',
    badgeStyle: 'bg-blue-600 hover:bg-blue-700 text-white',
    dealPrice: 450,
    originalPrice: 650,
    currency: 'GHS',
    image: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=600&q=80',
    link: '/products',
  },
];

export default function AdminFeaturedDealsPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openEditDialog, setOpenEditDialog] = useState(false);

  // New Deal Form state
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [badgeText, setBadgeText] = useState('');
  const [badgeStyle, setBadgeStyle] = useState('bg-primary text-white');
  const [dealPrice, setDealPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [image, setImage] = useState('');
  const [link, setLink] = useState('/products');

  // Edit Deal Form state
  const [editingDeal, setEditingDeal] = useState<FeaturedDeal | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editSubtitle, setEditSubtitle] = useState('');
  const [editBadgeText, setEditBadgeText] = useState('');
  const [editBadgeStyle, setEditBadgeStyle] = useState('bg-primary text-white');
  const [editDealPrice, setEditDealPrice] = useState('');
  const [editOriginalPrice, setEditOriginalPrice] = useState('');
  const [editImage, setEditImage] = useState('');
  const [editLink, setEditLink] = useState('/products');

  const dealsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'featuredDeals'));
  }, [firestore]);

  const { data: deals, isLoading } = useCollection<FeaturedDeal>(dealsQuery);

  const handleCreateDeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !badgeText || !dealPrice || !image || !firestore) {
      toast({
        variant: 'destructive',
        title: 'Validation Error',
        description: 'Please fill in all required fields.',
      });
      return;
    }

    startTransition(async () => {
      try {
        const dealId = `deal-${Date.now()}`;
        const newDeal: FeaturedDeal = {
          id: dealId,
          title,
          subtitle: subtitle || title,
          badgeText,
          badgeStyle: badgeStyle || 'bg-primary text-white',
          dealPrice: parseFloat(dealPrice),
          originalPrice: originalPrice ? parseFloat(originalPrice) : undefined,
          currency: 'GHS',
          image,
          link: link || '/products',
          createdAt: new Date().toISOString(),
        };

        await setDoc(doc(firestore, 'featuredDeals', dealId), newDeal);

        toast({
          title: 'Featured Deal Created',
          description: `"${title}" has been added and will appear on the homepage immediately.`,
        });

        // Reset
        setTitle('');
        setSubtitle('');
        setBadgeText('');
        setBadgeStyle('bg-primary text-white');
        setDealPrice('');
        setOriginalPrice('');
        setImage('');
        setLink('/products');
        setOpenAddDialog(false);
      } catch (err: any) {
        toast({
          variant: 'destructive',
          title: 'Error Creating Deal',
          description: err.message || 'Failed to create deal.',
        });
      }
    });
  };

  const startEditDeal = (deal: FeaturedDeal) => {
    setEditingDeal(deal);
    setEditTitle(deal.title);
    setEditSubtitle(deal.subtitle || '');
    setEditBadgeText(deal.badgeText);
    setEditBadgeStyle(deal.badgeStyle || 'bg-primary text-white');
    setEditDealPrice(deal.dealPrice.toString());
    setEditOriginalPrice(deal.originalPrice ? deal.originalPrice.toString() : '');
    setEditImage(deal.image);
    setEditLink(deal.link || '/products');
    setOpenEditDialog(true);
  };

  const handleUpdateDeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDeal || !firestore) return;

    if (!editTitle || !editBadgeText || !editDealPrice || !editImage) {
      toast({
        variant: 'destructive',
        title: 'Validation Error',
        description: 'Please fill in all required fields.',
      });
      return;
    }

    startTransition(async () => {
      try {
        const updatedDeal: Partial<FeaturedDeal> = {
          title: editTitle,
          subtitle: editSubtitle || editTitle,
          badgeText: editBadgeText,
          badgeStyle: editBadgeStyle,
          dealPrice: parseFloat(editDealPrice),
          originalPrice: editOriginalPrice ? parseFloat(editOriginalPrice) : undefined,
          currency: 'GHS',
          image: editImage,
          link: editLink || '/products',
        };

        await setDoc(doc(firestore, 'featuredDeals', editingDeal.id), updatedDeal, { merge: true });

        toast({
          title: 'Featured Deal Updated',
          description: `"${editTitle}" was updated successfully in real-time.`,
        });

        setOpenEditDialog(false);
        setEditingDeal(null);
      } catch (err: any) {
        toast({
          variant: 'destructive',
          title: 'Error Updating Deal',
          description: err.message || 'Failed to update deal.',
        });
      }
    });
  };

  const handleDeleteDeal = (dealId: string, dealTitle: string) => {
    if (!firestore) return;
    startTransition(async () => {
      try {
        await deleteDoc(doc(firestore, 'featuredDeals', dealId));
        toast({
          title: 'Deal Deleted',
          description: `"${dealTitle}" was removed.`,
        });
      } catch (err: any) {
        toast({
          variant: 'destructive',
          title: 'Error Deleting Deal',
          description: err.message || 'Failed to delete deal.',
        });
      }
    });
  };

  const handleSeedDefaults = () => {
    if (!firestore) return;
    startTransition(async () => {
      try {
        for (const deal of DEFAULT_DEALS) {
          const dealId = `deal-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
          await setDoc(doc(firestore, 'featuredDeals', dealId), {
            ...deal,
            id: dealId,
            createdAt: new Date().toISOString(),
          });
        }
        toast({
          title: 'Default Ghana Cedi Deals Seeded',
          description: '4 featured deals in Ghana Cedis have been published to Firestore!',
        });
      } catch (err: any) {
        toast({
          variant: 'destructive',
          title: 'Seeding Error',
          description: err.message || 'Failed to seed default deals.',
        });
      }
    });
  };

  return (
    <AdminAuthGuard>
      <div className="container mx-auto px-4 py-8 md:py-12 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" />
            Back to Admin Dashboard
          </Link>
          <Link href="/" target="_blank" className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline">
            View Live Storefront <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-6">
          <div className="space-y-1">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight flex items-center gap-2">
              <Sparkles className="w-8 h-8 text-primary" />
              Featured Deals Management
            </h1>
            <p className="text-muted-foreground">
              Modify, add, or delete featured promotional deals displayed on the homepage in real-time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(!deals || deals.length === 0) && (
              <Button onClick={handleSeedDefaults} variant="outline" disabled={isPending}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Seed Ghana Cedi Defaults
              </Button>
            )}

            <Dialog open={openAddDialog} onOpenChange={setOpenAddDialog}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Add New Deal
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[560px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Add New Featured Deal</DialogTitle>
                  <DialogDescription>
                    Create a promotional deal card displayed in Ghana Cedis (GH₵) on the home page.
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleCreateDeal} className="space-y-4 py-2">
                  <div className="space-y-2">
                    <Label htmlFor="deal-title">Deal Title *</Label>
                    <Input
                      id="deal-title"
                      placeholder="e.g. 4K Ultra Smart TV"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="deal-subtitle">Subtitle / Short Description</Label>
                    <Input
                      id="deal-subtitle"
                      placeholder="e.g. 55 Inch Crystal Display"
                      value={subtitle}
                      onChange={(e) => setSubtitle(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="badge-text">Badge Tag Text *</Label>
                      <Input
                        id="badge-text"
                        placeholder="e.g. Now GH₵ 4,999 or 50% OFF"
                        value={badgeText}
                        onChange={(e) => setBadgeText(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="badge-preset">Badge Color Theme</Label>
                      <select
                        id="badge-preset"
                        className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                        value={badgeStyle}
                        onChange={(e) => setBadgeStyle(e.target.value)}
                      >
                        {BADGE_PRESETS.map((preset) => (
                          <option key={preset.label} value={preset.style}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="deal-price">Deal Price (GH₵) *</Label>
                      <Input
                        id="deal-price"
                        type="number"
                        step="0.01"
                        placeholder="e.g. 4999"
                        value={dealPrice}
                        onChange={(e) => setDealPrice(e.target.value)}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="orig-price">Original Price (GH₵)</Label>
                      <Input
                        id="orig-price"
                        type="number"
                        step="0.01"
                        placeholder="e.g. 6500"
                        value={originalPrice}
                        onChange={(e) => setOriginalPrice(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="deal-link">Destination Link</Label>
                    <Input
                      id="deal-link"
                      placeholder="/products"
                      value={link}
                      onChange={(e) => setLink(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="deal-image">Image URL *</Label>
                    <Input
                      id="deal-image"
                      placeholder="https://images.unsplash.com/..."
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      required
                    />
                  </div>

                  {image && (
                    <div className="p-3 bg-muted/40 rounded-lg flex items-center gap-3">
                      <div className="relative w-14 h-14 rounded-md overflow-hidden bg-white border shrink-0">
                        <Image src={image} alt="Preview" fill className="object-cover" />
                      </div>
                      <div className="text-xs space-y-1">
                        <span className="font-semibold block">Preview:</span>
                        <Badge className={badgeStyle}>{badgeText || 'Badge'}</Badge>
                      </div>
                    </div>
                  )}

                  <DialogFooter className="pt-2">
                    <Button type="button" variant="outline" onClick={() => setOpenAddDialog(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={isPending} className="bg-primary">
                      {isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                      Publish Deal
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </header>

        {/* EDIT DEAL DIALOG */}
        <Dialog open={openEditDialog} onOpenChange={setOpenEditDialog}>
          <DialogContent className="sm:max-w-[560px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Pencil className="w-5 h-5 text-primary" />
                Modify Featured Deal
              </DialogTitle>
              <DialogDescription>
                Update the promotional copy, price, badge, and image for this deal card.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleUpdateDeal} className="space-y-4 py-2">
              <div className="space-y-2">
                <Label htmlFor="edit-deal-title">Deal Title *</Label>
                <Input
                  id="edit-deal-title"
                  placeholder="e.g. 4K Ultra Smart TV"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-deal-subtitle">Subtitle / Short Description</Label>
                <Input
                  id="edit-deal-subtitle"
                  placeholder="e.g. 55 Inch Crystal Display"
                  value={editSubtitle}
                  onChange={(e) => setEditSubtitle(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-badge-text">Badge Tag Text *</Label>
                  <Input
                    id="edit-badge-text"
                    placeholder="e.g. Now GH₵ 4,999 or 50% OFF"
                    value={editBadgeText}
                    onChange={(e) => setEditBadgeText(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-badge-preset">Badge Color Theme</Label>
                  <select
                    id="edit-badge-preset"
                    className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                    value={editBadgeStyle}
                    onChange={(e) => setEditBadgeStyle(e.target.value)}
                  >
                    {BADGE_PRESETS.map((preset) => (
                      <option key={preset.label} value={preset.style}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-deal-price">Deal Price (GH₵) *</Label>
                  <Input
                    id="edit-deal-price"
                    type="number"
                    step="0.01"
                    placeholder="e.g. 4999"
                    value={editDealPrice}
                    onChange={(e) => setEditDealPrice(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="edit-orig-price">Original Price (GH₵)</Label>
                  <Input
                    id="edit-orig-price"
                    type="number"
                    step="0.01"
                    placeholder="e.g. 6500"
                    value={editOriginalPrice}
                    onChange={(e) => setEditOriginalPrice(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-deal-link">Destination Link</Label>
                <Input
                  id="edit-deal-link"
                  placeholder="/products"
                  value={editLink}
                  onChange={(e) => setEditLink(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="edit-deal-image">Image URL *</Label>
                <Input
                  id="edit-deal-image"
                  placeholder="https://images.unsplash.com/..."
                  value={editImage}
                  onChange={(e) => setEditImage(e.target.value)}
                  required
                />
              </div>

              {editImage && (
                <div className="p-3 bg-muted/40 rounded-lg flex items-center gap-3">
                  <div className="relative w-14 h-14 rounded-md overflow-hidden bg-white border shrink-0">
                    <Image src={editImage} alt="Preview" fill className="object-cover" />
                  </div>
                  <div className="text-xs space-y-1">
                    <span className="font-semibold block">Live Badge Preview:</span>
                    <Badge className={editBadgeStyle}>{editBadgeText || 'Badge'}</Badge>
                  </div>
                </div>
              )}

              <DialogFooter className="pt-2">
                <Button type="button" variant="outline" onClick={() => setOpenEditDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isPending} className="bg-primary">
                  {isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                  Save Changes
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* ACTIVE DEALS CARD & TABLE */}
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <CardTitle className="text-xl">Active Featured Deals</CardTitle>
                <CardDescription>
                  {isLoading 
                    ? 'Loading deals from Firestore...' 
                    : `${deals?.length || 0} active featured deals configured in database.`}
                </CardDescription>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Live synced with Homepage
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[80px]">Preview</TableHead>
                    <TableHead>Title & Subtitle</TableHead>
                    <TableHead>Badge Tag</TableHead>
                    <TableHead>Deal Price (GH₵)</TableHead>
                    <TableHead>Destination</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-28 text-center">
                        <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                        <span className="text-xs text-muted-foreground block mt-2">Loading featured deals...</span>
                      </TableCell>
                    </TableRow>
                  ) : !deals || deals.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="h-36 text-center text-muted-foreground space-y-2">
                        <Tag className="w-8 h-8 mx-auto opacity-40" />
                        <p className="font-medium">No custom featured deals currently in Firestore.</p>
                        <p className="text-xs text-muted-foreground">The homepage is currently displaying the 4 default Ghana Cedi deals.</p>
                        <div className="pt-2">
                          <Button onClick={handleSeedDefaults} size="sm" variant="outline" disabled={isPending}>
                            <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                            Seed Ghana Cedi Deals to Edit
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    deals.map((deal) => (
                      <TableRow key={deal.id} className="hover:bg-muted/40">
                        <TableCell>
                          <div className="relative w-12 h-12 rounded-md overflow-hidden bg-slate-100 border">
                            <Image src={deal.image} alt={deal.title} fill className="object-cover" />
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          <div className="space-y-0.5">
                            <span className="font-bold text-foreground">{deal.title}</span>
                            {deal.subtitle && <p className="text-xs text-muted-foreground">{deal.subtitle}</p>}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={deal.badgeStyle || 'bg-primary text-white font-bold'}>
                            {deal.badgeText}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-extrabold text-foreground font-headline">
                          {formatGHS(deal.dealPrice, 'GHS')}
                          {deal.originalPrice && (
                            <span className="text-xs text-muted-foreground line-through ml-2 font-normal">
                              {formatGHS(deal.originalPrice, 'GHS')}
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground font-mono">
                          {deal.link || '/products'}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => startEditDeal(deal)}
                              disabled={isPending}
                              className="h-8 text-xs font-semibold hover:border-primary hover:text-primary"
                            >
                              <Pencil className="w-3.5 h-3.5 mr-1" />
                              Modify
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteDeal(deal.id, deal.title)}
                              disabled={isPending}
                              className="h-8 text-xs font-semibold"
                            >
                              <Trash2 className="w-3.5 h-3.5 mr-1" />
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminAuthGuard>
  );
}
