
'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { ProductCard } from '@/components/product-card';
import { PackageSearch, Loader2 } from 'lucide-react';
import type { Product, ProductCategory, ProductTier, ProductAvailability } from '@/lib/types';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { ProductFilterSidebar } from '@/components/product-filter-sidebar';
import { Button } from '@/components/ui/button';

const categoryToSlug = (category: string) => category.toLowerCase().replace(/\s+/g, '-');

export default function ProductsPage() {
  const firestore = useFirestore();
  
  const productsQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'products'));
  }, [firestore]);

  const { data: products, isLoading } = useCollection<Product>(productsQuery);

  const categoryOrder: ProductCategory[] = [
    'Electronics',
    'Gadgets',
    'Home Appliances',
    'Fitness Equipment',
    'Home Improvement',
    'Fashion',
    'Building Materials',
    'Cosmetics',
    'Jewellery',
    'Apparel',
  ];
  
  const tierOrder: ProductTier[] = ['High End', 'Premium', 'Economy'];
  const availabilityOptions: ProductAvailability[] = ['Pre-order', 'Available', 'Out of Stock'];

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedTiers, setSelectedTiers] = useState<string[]>([]);
  const [selectedSubCategories, setSelectedSubCategories] = useState<string[]>([]);
  const [selectedAvailabilities, setSelectedAvailabilities] = useState<string[]>([]);


  const handleCategoryChange = (category: string) => {
    setSelectedCategories(prev =>
      prev.includes(category) ? prev.filter(c => c !== category) : [...prev, category]
    );
  };

  const handleTierChange = (tier: string) => {
    setSelectedTiers(prev =>
      prev.includes(tier) ? prev.filter(t => t !== tier) : [...prev, tier]
    );
  };
  
  const handleSubCategoryChange = (subCategory: string, isSelected: boolean) => {
    setSelectedSubCategories(prev =>
      isSelected ? [...prev, subCategory] : prev.filter(sc => sc !== subCategory)
    );
  };

  const handleAvailabilityChange = (availability: string) => {
    setSelectedAvailabilities(prev =>
      prev.includes(availability) ? prev.filter(a => a !== availability) : [...prev, availability]
    );
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedTiers([]);
    setSelectedSubCategories([]);
    setSelectedAvailabilities([]);
  };

  const { filteredProducts, groupedProducts, subCategoriesByCategory } = useMemo(() => {
    if (!products) {
      return { filteredProducts: [], groupedProducts: {}, subCategoriesByCategory: {} };
    }

    const subCats = products.reduce((acc, product) => {
        if (!acc[product.category]) {
        acc[product.category] = [];
        }
        if (product.subCategory && !acc[product.category].includes(product.subCategory)) {
        acc[product.category].push(product.subCategory);
        }
        return acc;
    }, {} as Record<string, string[]>);
    
    // Manually add missing subcategories so they appear in the filter
    if (subCats['Fashion']) {
        const fashionSubcategories = new Set(subCats['Fashion']);
        fashionSubcategories.add('Men');
        fashionSubcategories.add('Women');
        fashionSubcategories.add('Kids (Male)');
        fashionSubcategories.add('Kids (Female)');
        subCats['Fashion'] = Array.from(fashionSubcategories).sort();
    }


    const fProducts = products.filter(product => {
        const categoryMatch = selectedCategories.length === 0 || selectedCategories.includes(product.category);
        const tierMatch = selectedTiers.length === 0 || selectedTiers.includes(product.tier);
        const subCategoryMatch = selectedSubCategories.length === 0 || selectedSubCategories.includes(product.subCategory);
        const availabilityMatch = selectedAvailabilities.length === 0 || selectedAvailabilities.includes(product.availability);
        return categoryMatch && tierMatch && subCategoryMatch && availabilityMatch;
    });

    const gProducts = fProducts.reduce((acc, product) => {
        const { category } = product;
        if (!acc[category]) {
        acc[category] = [];
        }
        acc[category].push(product);
        return acc;
    }, {} as Record<string, Product[]>);

    return { filteredProducts: fProducts, groupedProducts: gProducts, subCategoriesByCategory: subCats };

  }, [products, selectedCategories, selectedTiers, selectedSubCategories, selectedAvailabilities]);



  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <header className="text-center mb-8 md:mb-12">
        <h1 className="font-headline text-3xl md:text-5xl font-extrabold tracking-tight text-foreground">All Products</h1>
        <p className="mt-3 text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
          Be the first to own the future. Browse our collection of products available for pre-order.
        </p>
      </header>

      <div className="grid lg:grid-cols-4 gap-8">
        <aside className="lg:col-span-1">
           <ProductFilterSidebar
            className="sticky top-20"
            categories={categoryOrder}
            tiers={tierOrder}
            availabilityOptions={availabilityOptions}
            subCategoriesByCategory={subCategoriesByCategory}
            selectedCategories={selectedCategories}
            selectedTiers={selectedTiers}
            selectedSubCategories={selectedSubCategories}
            selectedAvailabilities={selectedAvailabilities}
            onCategoryChange={handleCategoryChange}
            onTierChange={handleTierChange}
            onSubCategoryChange={handleSubCategoryChange}
            onAvailabilityChange={handleAvailabilityChange}
            onClearFilters={clearFilters}
          />
        </aside>

        <main className="lg:col-span-3">
          {isLoading ? (
            <div className="flex justify-center items-center h-96">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
          ) : filteredProducts.length > 0 ? (
            <div className="space-y-12">
              {categoryOrder
                .filter(category => groupedProducts[category] && groupedProducts[category].length > 0)
                .map((category) => (
                <section key={category} id={categoryToSlug(category)} className="scroll-mt-20">
                  <h2 className="font-headline text-2xl md:text-3xl font-bold tracking-tight mb-6 border-b pb-3"><Link href={`/products#${categoryToSlug(category)}`} className="hover:text-primary transition-colors">{category}</Link></h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-6">
                    {groupedProducts[category].map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
             <div className="text-center py-16">
              <PackageSearch className="mx-auto h-16 w-16 text-muted-foreground" />
              <h2 className="mt-4 text-2xl font-semibold">No Products Found</h2>
              <p className="mt-2 text-muted-foreground">Try adjusting your filters to see more products.</p>
               <Button onClick={clearFilters} variant="outline" className="mt-4">Clear Filters</Button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
