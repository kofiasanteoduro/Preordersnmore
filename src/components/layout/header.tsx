
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { 
  ShoppingCart, 
  Menu, 
  User, 
  LogOut, 
  ChevronDown, 
  Cog, 
  ListOrdered, 
  UserCircle,
  Heart,
  Search,
  MessageSquarePlus,
  Sparkles
} from 'lucide-react';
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
} from "@/components/ui/dropdown-menu";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useState } from 'react';
import { useUser, useAuth as useFirebaseAuth } from '@/firebase';
import { useCart } from '@/hooks/use-cart';
import { useProductCategories } from '@/contexts/ProductCategoriesContext';
import { ADMIN_EMAIL } from '@/lib/config';

const categoryToSlug = (category: string) => category.toLowerCase().replace(/\s+/g, '-');

const LogoIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    {...props}
  >
    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <circle cx="12" cy="12" r="3" className="fill-primary" />
  </svg>
);

export function Header() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user } = useUser();
  const auth = useFirebaseAuth();
  const { getCartItemCount } = useCart();
  const cartItemCount = getCartItemCount();
  const { categories: productCategories } = useProductCategories();

  const isAdmin = user?.email === ADMIN_EMAIL;

  const NavLink = ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) => {
    const isActive = pathname === href || (href !== '/' && pathname.startsWith(href));
    return (
      <Link
        href={href}
        className={cn(
          'relative text-sm font-semibold transition-colors hover:text-primary py-2 px-3',
          isActive ? 'text-primary font-bold' : 'text-slate-600 dark:text-slate-300',
          className
        )}
        onClick={() => setIsMenuOpen(false)}
      >
        {children}
        {isActive && (
          <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-primary rounded-full" />
        )}
      </Link>
    );
  };

  const DesktopNav = () => (
    <nav className="flex items-center space-x-1 text-sm font-medium">
      <NavLink href="/">Home</NavLink>
      <NavLink href="/products">Shop</NavLink>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className={cn(
            'text-sm font-semibold h-auto px-3 py-2 text-slate-600 dark:text-slate-300 hover:text-primary focus-visible:ring-0',
            pathname.startsWith('/products') && 'text-primary'
          )}>
            Deals <ChevronDown className="ml-1 h-3.5 w-3.5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48">
          <DropdownMenuItem asChild>
            <Link href="/products" className="font-medium">All Deals</Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {productCategories.map(category => (
            <DropdownMenuItem key={category} asChild>
              <Link href={`/products#${categoryToSlug(category)}`}>{category}</Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      <NavLink href="/discover">About</NavLink>
      <NavLink href="/orders">Contact</NavLink>
    </nav>
  );

  const MobileNav = () => (
    <nav className="flex flex-col text-base space-y-3 font-medium">
      <NavLink href="/">Home</NavLink>
      <NavLink href="/products">Shop</NavLink>
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="products" className="border-b-0">
          <AccordionTrigger className={cn(
            'flex items-center text-sm font-semibold transition-colors hover:no-underline hover:text-primary py-2',
            pathname.startsWith('/products') ? 'text-primary' : 'text-slate-600'
          )}>
            Deals & Categories
          </AccordionTrigger>
          <AccordionContent>
            <div className="flex flex-col space-y-2 pl-4 pt-1 border-l">
              <NavLink href="/products">All Products</NavLink>
              {productCategories.map(category => (
                <NavLink key={category} href={`/products#${categoryToSlug(category)}`}>{category}</NavLink>
              ))}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
      <NavLink href="/discover">About</NavLink>
      <NavLink href="/orders">Order Tracking</NavLink>
    </nav>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md">
      <div className="container mx-auto px-4 flex h-16 items-center justify-between gap-4">
        {/* Mobile menu trigger */}
        <div className="md:hidden flex items-center">
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="text-slate-700">
                <Menu className="h-6 w-6" />
                <span className="sr-only">Open Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72">
              <SheetHeader>
                <SheetTitle><span className="sr-only">Menu</span></SheetTitle>
                <SheetDescription><span className="sr-only">Navigation menu</span></SheetDescription>
              </SheetHeader>
              <div className="p-4">
                <Link href="/" className="flex items-center space-x-2 mb-6" onClick={() => setIsMenuOpen(false)}>
                  <LogoIcon className="h-7 w-7 text-primary" />
                  <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
                    Ange<span className="text-primary">bote</span>
                  </span>
                </Link>
                <MobileNav />
              </div>
            </SheetContent>
          </Sheet>
        </div>

        {/* Brand Logo & Desktop Navigation */}
        <div className="flex items-center space-x-8">
          <Link href="/" className="flex items-center space-x-2">
            <LogoIcon className="h-7 w-7 text-primary" />
            <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white font-headline">
              Ange<span className="text-primary">bote</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center">
            <DesktopNav />
          </div>
        </div>

        {/* Right utility items */}
        <div className="flex items-center space-x-3 md:space-x-4">
          {/* My Account link button */}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="hidden lg:flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-primary">
                  <User className="h-4 w-4 text-primary" />
                  <span>My Account</span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>{user.displayName || user.email}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {isAdmin && (
                  <DropdownMenuItem asChild>
                    <Link href="/admin">
                      <Cog className="mr-2 h-4 w-4 text-primary" />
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
                    My Orders
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => auth.signOut()}>
                  <LogOut className="mr-2 h-4 w-4 text-destructive" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href="/login" className="hidden lg:flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-primary">
              <User className="h-4 w-4 text-primary" />
              <span>My Account</span>
            </Link>
          )}

          {/* Wishlist Icon */}
          <Button variant="ghost" size="icon" className="text-slate-700 dark:text-slate-200 hover:text-primary" asChild>
            <Link href="/products" title="Wishlist">
              <Heart className="h-5 w-5" />
              <span className="sr-only">Wishlist</span>
            </Link>
          </Button>

          {/* Shopping Cart Icon with Badge */}
          <Button variant="ghost" size="icon" className="relative text-slate-700 dark:text-slate-200 hover:text-primary" asChild>
            <Link href="/cart" title="Cart">
              <ShoppingCart className="h-5 w-5" />
              {cartItemCount > 0 ? (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white animate-pulse">
                  {cartItemCount}
                </span>
              ) : (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary/20 text-[10px] font-bold text-primary">
                  0
                </span>
              )}
              <span className="sr-only">Shopping Cart</span>
            </Link>
          </Button>

          {/* Chat Notification Icon */}
          <div className="relative">
            <Button variant="ghost" size="icon" className="relative text-primary bg-blue-50 dark:bg-slate-800 hover:bg-blue-100 rounded-full" title="Chat Support">
              <MessageSquarePlus className="h-5 w-5 text-primary" />
              <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-primary text-[9px] font-extrabold text-white">
                +
              </span>
            </Button>
          </div>

          {/* Search Icon */}
          <Button variant="ghost" size="icon" className="text-slate-700 dark:text-slate-200 hover:text-primary" asChild>
            <Link href="/products" title="Search">
              <Search className="h-5 w-5" />
              <span className="sr-only">Search</span>
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

