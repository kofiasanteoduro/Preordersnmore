
'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import type { ProductCategory } from '@/lib/types';

// The hardcoded categories that were in the products page.
// This is used for the header dropdown as fetching this data in the layout is problematic.
const staticCategories: ProductCategory[] = [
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

interface ProductCategoriesContextType {
  categories: ProductCategory[];
}

const ProductCategoriesContext = createContext<ProductCategoriesContextType>({
    categories: staticCategories
});

export function ProductCategoriesProvider({ children }: { children: ReactNode }) {
  // The value is now static and doesn't need to be passed in as a prop.
  const value = { categories: staticCategories };
  return (
    <ProductCategoriesContext.Provider value={value}>
      {children}
    </ProductCategoriesContext.Provider>
  );
}

export function useProductCategories() {
  const context = useContext(ProductCategoriesContext);
  if (context === null) {
    // This should not happen with the new structure.
    throw new Error('useProductCategories must be used within a ProductCategoriesProvider');
  }
  return context;
}
