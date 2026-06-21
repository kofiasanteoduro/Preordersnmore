
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ShoppingCart, Menu, User, LogOut, ChevronDown, Cog, ListOrdered, UserCircle } from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { useState } from 'react';
import { useUser, useAuth as useFirebaseAuth } from '@/firebase';
import type { ProductCategory } from '@/lib/types';
import { useCart } from '@/hooks/use-cart';
import { useProductCategories } from '@/contexts/ProductCategoriesContext';
import { ADMIN_EMAIL } from '@/lib/config';


const categoryToSlug = (category: string) => category.toLowerCase().replace(/\s+/g, '-');

const LogoIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 256 256"
    {...props}
    fill="currentColor"
  >
    <path d="M128 24a104 104 0 1 0 104 104A104.11 104.11 0 0 0 128 24Zm3.36 121.36a8 8 0 0 1-11.31 1.36l-24-18a8 8 0 0 1 10-12.72l18.63 13.91 18.64-13.91a8 8 0 0 1 10 12.72l-24 18Zm-3.35-26.71a12 12 0 1 1 12-12a12 12 0 0 1-12 12Zm0-88a24 24 0 0 1 23.36 19.46a8 8 0 0 1-15.86 2.08a8 8 0 0 0-15 0a8 8 0 0 1-15.86-2.08A24 24 0 0 1 128 30.64Z" />
  </svg>
);


export function Header() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user } = useUser();
  const auth = useFirebaseAuth();
  const { getCartItemCount } = useCart();
  const cartItemCount = getCartItemCount();
  // Using the context now, which gets its value from the layout
  const { categories: productCategories } = useProductCategories();

  const isAdmin = user?.email === ADMIN_EMAIL;

  const NavLink = ({ href, children, className }: { href: string; children: React.ReactNode, className?: string }) => (
    <Link
      href={href}
      className={cn(
        'text-sm font-medium transition-colors hover:text-primary',
        (pathname === href || (href !== '/' && pathname.startsWith(href))) ? 'text-primary' : 'text-muted-foreground',
        className
      )}
      onClick={() => setIsMenuOpen(false)}
    >
      {children}
    </Link>
  );
  
  const DesktopNav = () => (
    <nav className="flex items-center space-x-1 text-sm font-medium">
      <NavLink href="/" className="px-3 py-2">Home</NavLink>
      
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className={cn(
            'text-sm font-medium h-auto px-3 py-2',
            pathname.startsWith('/products') ? 'text-primary' : 'text-muted-foreground',
            'hover:text-primary focus-visible:ring-0'
          )}>
            Products <ChevronDown className="ml-1 h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem asChild>
            <Link href="/products">All Products</Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator/>
          {productCategories.map(category => (
            <DropdownMenuItem key={category} asChild>
              <Link href={`/products#${categoryToSlug(category)}`}>{category}</Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <NavLink href="/orders" className="px-3 py-2 whitespace-nowrap">Order Tracking</NavLink>
      <NavLink href="/discover" className="px-3 py-2">Discover</NavLink>
    </nav>
  );

  const MobileNav = () => (
    <nav className="flex flex-col text-lg space-y-2">
      <NavLink href="/">Home</NavLink>
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="products" className="border-b-0">
          <AccordionTrigger className={cn(
            'flex items-center text-sm font-medium transition-colors hover:no-underline hover:text-primary py-2',
            pathname.startsWith('/products') ? 'text-primary' : 'text-muted-foreground'
            )}>
            Products
          </AccordionTrigger>
          <AccordionContent>
            <div className="flex flex-col space-y-2 pl-4 pt-2 border-l">
              <NavLink href="/products">All Products</NavLink>
              {productCategories.map(category => (
                <NavLink key={category} href={`/products#${categoryToSlug(category)}`}>{category}</NavLink>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      <NavLink href="/orders">Order Tracking</NavLink>
      <NavLink href="/discover">Discover</NavLink>
    </nav>
  )


  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 items-center">
        <div className="mr-4 hidden md:flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <LogoIcon className="h-6 w-6 text-primary" />
            <span className="font-bold">Pre-orders N More</span>
          </Link>
          <DesktopNav />
        </div>

        <div className="md:hidden">
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Open Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
               <SheetHeader>
                <SheetTitle><span className="sr-only">Menu</span></SheetTitle>
                <SheetDescription><span className="sr-only">Mobile navigation menu for Pre-orders N More.</span></SheetDescription>
              </SheetHeader>
              <div className="p-4">
                <Link href="/" className="mr-6 flex items-center space-x-2 mb-6" onClick={() => setIsMenuOpen(false)}>
                  <LogoIcon className="h-6 w-6 text-primary" />
                  <span className="font-bold">Pre-orders N More</span>
                </Link>
                <MobileNav />
              </div>
            </SheetContent>
          </Sheet>
        </div>

        <div className="flex flex-1 items-center justify-between space-x-2 md:justify-end">
          <div className="flex-1 md:hidden">
            <Link href="/" className="flex items-center justify-center space-x-2">
                <LogoIcon className="h-6 w-6 text-primary" />
                <span className="font-bold">Pre-orders N More</span>
            </Link>
          </div>
          <Button variant="ghost" size="icon" asChild>
            <Link href="/cart" className="relative">
              {cartItemCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {cartItemCount}
                </span>
              )}
              <ShoppingCart className="h-5 w-5" />
              <span className="sr-only">Shopping Cart</span>
            </Link>
          </Button>

          {user ? (
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="secondary" size="icon" className="rounded-full">
                  <User className="h-5 w-5" />
                  <span className="sr-only">Toggle user menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {isAdmin && (
                   <DropdownMenuItem asChild>
                    <Link href="/admin">
                      <Cog className="mr-2 h-4 w-4" />
                      Admin Panel
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild>
                  <Link href="/profile">
                    <UserCircle className="mr-2 h-4 w-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                   <Link href="/orders">
                    <ListOrdered className="mr-2 h-4 w-4" />
                    Orders
                   </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => auth.signOut()}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2">
               <Button variant="ghost" asChild size="sm">
                  <Link href="/login">Login</Link>
               </Button>
               <Button asChild size="sm">
                  <Link href="/register">Sign Up</Link>
               </Button>
            </div>
          )}

        </div>
      </div>
    </header>
  );
}
