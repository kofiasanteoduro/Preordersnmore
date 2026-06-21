
'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChevronRight, Tv, ToyBrick, Refrigerator, Dumbbell, Hammer, Shirt, Construction, Gem, SprayCan, Tally1 } from 'lucide-react';
import type { ProductCategory, ProductTier, ProductAvailability } from '@/lib/types';
import { cn } from '@/lib/utils';

interface ProductFilterSidebarProps {
  categories: ProductCategory[];
  tiers: ProductTier[];
  availabilityOptions: ProductAvailability[];
  subCategoriesByCategory: Record<string, string[]>;
  selectedCategories: string[];
  selectedTiers: string[];
  selectedSubCategories: string[];
  selectedAvailabilities: string[];
  onCategoryChange: (category: string) => void;
  onTierChange: (tier: string) => void;
  onSubCategoryChange: (subCategory: string, isSelected: boolean) => void;
  onAvailabilityChange: (availability: string) => void;
  onClearFilters: () => void;
  className?: string;
}

const categoryIcons: Record<ProductCategory, React.ReactNode> = {
  Electronics: <Tv className="h-4 w-4 text-muted-foreground" />,
  Gadgets: <ToyBrick className="h-4 w-4 text-muted-foreground" />,
  'Home Appliances': <Refrigerator className="h-4 w-4 text-muted-foreground" />,
  'Fitness Equipment': <Dumbbell className="h-4 w-4 text-muted-foreground" />,
  'Home Improvement': <Hammer className="h-4 w-4 text-muted-foreground" />,
  Fashion: <Shirt className="h-4 w-4 text-muted-foreground" />,
  'Building Materials': <Construction className="h-4 w-4 text-muted-foreground" />,
  Cosmetics: <SprayCan className="h-4 w-4 text-muted-foreground" />,
  Jewellery: <Gem className="h-4 w-4 text-muted-foreground" />,
  Apparel: <Shirt className="h-4 w-4 text-muted-foreground" />,
};

export function ProductFilterSidebar({
  categories,
  tiers,
  availabilityOptions,
  subCategoriesByCategory,
  selectedCategories = [],
  selectedTiers = [],
  selectedSubCategories = [],
  selectedAvailabilities = [],
  onCategoryChange,
  onTierChange,
  onSubCategoryChange,
  onAvailabilityChange,
  onClearFilters,
  className,
}: ProductFilterSidebarProps) {
  const hasActiveFilters = selectedCategories.length > 0 || selectedTiers.length > 0 || selectedSubCategories.length > 0 || selectedAvailabilities.length > 0;

  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="flex flex-row items-center justify-between border-b px-4 py-3">
        <CardTitle className="text-lg">Filters</CardTitle>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={onClearFilters} className="-mr-2 h-8">
            Clear
          </Button>
        )}
      </CardHeader>
      <CardContent className="p-4 space-y-6">
        <div>
          <h3 className="font-semibold mb-3">Availability</h3>
          <div className="space-y-2">
            {availabilityOptions.map((availability) => (
              <div key={availability} className="flex items-center space-x-2">
                <Checkbox
                  id={`availability-${availability}`}
                  checked={selectedAvailabilities.includes(availability)}
                  onCheckedChange={() => onAvailabilityChange(availability)}
                />
                <Label htmlFor={`availability-${availability}`} className="font-normal text-sm cursor-pointer flex-1">
                  {availability}
                </Label>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h3 className="font-semibold mb-3">Tier</h3>
          <div className="space-y-2">
            {tiers.map((tier) => (
              <div key={tier} className="flex items-center space-x-2">
                <Checkbox
                  id={`tier-${tier}`}
                  checked={selectedTiers.includes(tier)}
                  onCheckedChange={() => onTierChange(tier)}
                />
                <Label htmlFor={`tier-${tier}`} className="font-normal text-sm cursor-pointer flex-1">
                  {tier}
                </Label>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h3 className="font-semibold mb-3">Category</h3>
          <div className="space-y-2">
            {categories.map((category) => (
              <div key={category} className="flex items-center space-x-2 group">
                <Checkbox
                  id={`category-${category}`}
                  checked={selectedCategories.includes(category)}
                  onCheckedChange={() => onCategoryChange(category)}
                />
                <div className="flex items-center gap-2 flex-1">
                   {categoryIcons[category as ProductCategory]}
                  <Label htmlFor={`category-${category}`} className="font-normal text-sm cursor-pointer flex-1">
                    {category}
                  </Label>
                </div>
                {subCategoriesByCategory[category] && subCategoriesByCategory[category].length > 0 && (
                  <Popover>
                    <PopoverTrigger asChild>
                       <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ChevronRight className="h-4 w-4" />
                       </Button>
                    </PopoverTrigger>
                    <PopoverContent side="right" align="start" className="w-64 p-0">
                      <ScrollArea className="h-72">
                        <div className="p-4">
                          <h4 className="font-semibold mb-2">{category}</h4>
                          {subCategoriesByCategory[category].map((sub) => (
                            <div key={sub} className="flex items-center space-x-2 py-1">
                               <Checkbox
                                id={`sub-${sub}`}
                                checked={selectedSubCategories.includes(sub)}
                                onCheckedChange={(checked) => onSubCategoryChange(sub, !!checked)}
                              />
                              <Label htmlFor={`sub-${sub}`} className="font-normal text-sm text-muted-foreground cursor-pointer flex-1">
                                {sub}
                              </Label>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </PopoverContent>
                  </Popover>
                )}
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
