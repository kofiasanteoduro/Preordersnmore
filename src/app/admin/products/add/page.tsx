
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import Image from 'next/image';

import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { AdminAuthGuard } from '@/components/admin-auth-guard';

import { useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { collection, doc, setDoc } from 'firebase/firestore';
import type { Product, ProductCategory, ProductTier, ProductAvailability, Currency } from '@/lib/types';


const productCategories: [ProductCategory, ...ProductCategory[]] = [ 'Electronics', 'Gadgets', 'Home Appliances', 'Fitness Equipment', 'Home Improvement', 'Fashion', 'Building Materials', 'Cosmetics', 'Jewellery', 'Apparel' ];
const productTiers: [ProductTier, ...ProductTier[]] = ['High End', 'Premium', 'Economy'];
const availabilityOptions: [ProductAvailability, ...ProductAvailability[]] = ['Pre-order', 'Available', 'Out of Stock'];
const currencyOptions: [Currency, ...Currency[]] = ['GHS', 'USD', 'GBP'];

const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  model: z.string().min(1, 'Model is required'),
  description: z.string().min(1, 'Short description is required'),
  longDescription: z.string().min(1, 'Long description is required'),
  price: z.coerce.number().min(0, 'Price must be a positive number'),
  priceBulk: z.coerce.number().min(0, 'Bulk price must be a positive number'),
  currency: z.enum(currencyOptions),
  bulkQuantityThreshold: z.coerce.number().int().min(1, 'Bulk quantity must be at least 1'),
  images: z.string().min(1, 'At least one image URL is required'),
  brand: z.string().min(1, 'Brand is required'),
  category: z.enum(productCategories),
  subCategory: z.string().min(1, 'Subcategory is required'),
  tier: z.enum(productTiers),
  availability: z.enum(availabilityOptions),
  minOfferPrice: z.coerce.number().min(0, 'Minimum offer price must be a positive number').optional().or(z.literal('')),
});

type ProductFormValues = z.infer<typeof productSchema>;

export default function AddProductPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const firestore = useFirestore();

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      model: '',
      description: '',
      longDescription: '',
      price: 0,
      priceBulk: 0,
      images: '',
      brand: '',
      subCategory: '',
      availability: 'Pre-order',
      tier: 'Economy',
      category: 'Gadgets',
      currency: 'GHS',
      bulkQuantityThreshold: 10,
      minOfferPrice: '',
    },
  });
  
  const watchedImageUrls = form.watch('images');
  const imagePreviews = watchedImageUrls
    ? watchedImageUrls
        .split(',')
        .map(url => url.trim())
        .filter(url => url.startsWith('http'))
    : [];

  const onSubmit = (data: ProductFormValues) => {
    if (!firestore) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Database connection not available.',
      });
      return;
    }
    setIsSubmitting(true);
    
    const productCollection = collection(firestore, 'products');
    const newDocRef = doc(productCollection);

    const minOfferPriceNum = (data.minOfferPrice !== '' && data.minOfferPrice !== undefined) ? Number(data.minOfferPrice) : undefined;

    const newProduct: Product = {
        id: newDocRef.id,
        ...data,
        images: data.images.split(',').map(url => url.trim()).filter(url => url),
        minOfferPrice: minOfferPriceNum,
    };

    if (newProduct.images.length === 0) {
        toast({
            variant: 'destructive',
            title: 'Validation Error',
            description: 'At least one image URL is required.'
        });
        setIsSubmitting(false);
        return;
    }

    setDoc(newDocRef, newProduct)
      .then(() => {
        toast({
          title: 'Product Added!',
          description: `${data.name} has been successfully added.`,
        });
        router.push('/admin/products');
      })
      .catch((error: any) => {
        console.error("Failed to add product:", error);
        
        const permissionError = new FirestorePermissionError({
            path: newDocRef.path,
            operation: 'create',
            requestResourceData: newProduct,
        });
        errorEmitter.emit('permission-error', permissionError);

        toast({
          variant: 'destructive',
          title: 'Error Adding Product',
          description: 'You may not have permission to perform this action. The error has been logged.',
        });
      }).finally(() => {
        setIsSubmitting(false);
      });
  };


  return (
    <AdminAuthGuard>
      <div className="container mx-auto px-4 py-8 md:py-12">
        <div className="flex items-center justify-between mb-6">
          <Link href="/admin/products" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="w-4 h-4" />
            Back to Products
          </Link>
        </div>
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Add New Product</h1>
          <p className="text-muted-foreground">Fill out the form below to add a new item to your store.</p>
        </header>

        <Card>
          <CardContent className="p-6">
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                
                <div className="grid md:grid-cols-2 gap-8">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Product Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Chrono-Gauntlet" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="brand"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Brand</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., FutureTech" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <FormField
                    control={form.control}
                    name="model"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Model</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., CG-2024" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Short Description</FormLabel>
                      <FormControl>
                        <Textarea placeholder="A brief, catchy description for the product card." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="longDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Long Description</FormLabel>
                      <FormControl>
                        <Textarea placeholder="A detailed description for the product page." className="min-h-32" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid md:grid-cols-4 gap-8">
                  <FormField
                    control={form.control}
                    name="currency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Currency</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a currency" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {currencyOptions.map(currency => (
                              <SelectItem key={currency} value={currency}>{currency}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="priceBulk"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bulk Price</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="bulkQuantityThreshold"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Bulk Quantity Threshold</FormLabel>
                        <FormControl>
                          <Input type="number" step="1" {...field} />
                        </FormControl>
                        <FormDescription>Min quantity for bulk price.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid md:grid-cols-1 gap-8 bg-muted/20 p-6 rounded-lg border border-dashed">
                  <FormField
                    control={form.control}
                    name="minOfferPrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-semibold text-base">Minimum Offer Price (Optional)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" placeholder="Leave empty to disable 'Make an Offer' for this product" {...field} />
                        </FormControl>
                        <FormDescription>
                          Enables the "Offer Price" feature for customers on this product. Offers at or above this price will be instantly accepted by the auto-checker. Offers below this price will be instantly rejected.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="images"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Image URLs</FormLabel>
                      <FormControl>
                        <Input placeholder="https://i.ibb.co/your-image.png, https://another.site/img.jpg" {...field} />
                      </FormControl>
                      <FormDescription>
                        You must use a direct link to an image file (e.g., ending in .jpg or .png). To get this, right-click an image online and choose 'Copy Image Address'. Separate multiple URLs with a comma.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {imagePreviews.length > 0 && (
                  <div>
                    <FormLabel>Image Previews</FormLabel>
                    <div className="mt-2 flex flex-wrap gap-4 rounded-lg border p-4">
                      {imagePreviews.map((url, index) => (
                        <div key={index} className="relative h-32 w-32 bg-muted/20 rounded-md">
                          <Image
                            src={url}
                            alt={`Preview ${index + 1}`}
                            fill
                            className="rounded-md object-contain"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}


                <div className="grid md:grid-cols-3 gap-8">
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {productCategories.map(cat => (
                              <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="subCategory"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Subcategory</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Wearables" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="tier"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tier</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a tier" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {productTiers.map(tier => (
                              <SelectItem key={tier} value={tier}>{tier}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-8 items-start">
                    <FormField
                      control={form.control}
                      name="availability"
                      render={({ field }) => (
                          <FormItem>
                          <FormLabel>Availability</FormLabel>
                          <FormControl>
                              <RadioGroup
                              onValueChange={field.onChange}
                              defaultValue={field.value}
                              className="flex items-center space-x-4 pt-2"
                              >
                              <FormItem className="flex items-center space-x-2 space-y-0">
                                  <FormControl>
                                  <RadioGroupItem value="Pre-order" />
                                  </FormControl>
                                  <FormLabel className="font-normal">Pre-order</FormLabel>
                              </FormItem>
                              <FormItem className="flex items-center space-x-2 space-y-0">
                                  <FormControl>
                                  <RadioGroupItem value="Available" />
                                  </FormControl>
                                  <FormLabel className="font-normal">Available</FormLabel>
                              </FormItem>
                              <FormItem className="flex items-center space-x-2 space-y-0">
                                  <FormControl>
                                  <RadioGroupItem value="Out of Stock" />
                                  </FormControl>
                                  <FormLabel className="font-normal">Out of Stock</FormLabel>
                              </FormItem>
                              </RadioGroup>
                          </FormControl>
                          <FormMessage />
                          </FormItem>
                      )}
                      />
                </div>

                <div className="flex justify-end gap-4">
                    <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Add Product
                  </Button>
                </div>

              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </AdminAuthGuard>
  );
}
