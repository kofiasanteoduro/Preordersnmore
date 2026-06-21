'use client'

import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card'
import Image from 'next/image'
import { ArrowLeft, Lock, ShoppingCart, Truck, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useToast } from '@/hooks/use-toast'
import React, { useEffect, useState, useTransition } from 'react'
import { useCart } from '@/hooks/use-cart'
import { useUser, useFirestore } from '@/firebase'
import { formatGHS } from '@/lib/currency'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { createOrder } from '@/lib/client-data'


const ghanaRegions = [
  "Ahafo",
  "Ashanti",
  "Bono",
  "Bono East",
  "Central",
  "Eastern",
  "Greater Accra",
  "North East",
  "Northern",
  "Oti",
  "Savannah",
  "Upper East",
  "Upper West",
  "Volta",
  "Western",
  "Western North"
];


export default function CheckoutPage() {
  const router = useRouter()
  const { toast } = useToast()
  const { cart, getCartTotal, getItemPrice } = useCart()
  const { user, isUserLoading } = useUser()
  const firestore = useFirestore()
  
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [digitalAddress, setDigitalAddress] = useState('');
  const [city, setCity] = useState('');
  const [region, setRegion] = useState('');
  
  const [isFormValid, setIsFormValid] = useState(false);
  const [isProcessing, startTransition] = useTransition();

  useEffect(() => {
    if (user) {
      const nameParts = user.displayName?.split(' ') || [];
      setFirstName(nameParts[0] || '');
      setLastName(nameParts.slice(1).join(' ') || '');
      setEmail(user.email || '');
    }
  }, [user]);
  
  useEffect(() => {
    // Validate form whenever a required field changes
    const isValid = firstName.trim() !== '' &&
                    lastName.trim() !== '' &&
                    email.trim() !== '' &&
                    phone.trim() !== '' &&
                    address.trim() !== '' &&
                    digitalAddress.trim() !== '' &&
                    city.trim() !== '' &&
                    region.trim() !== '';
    setIsFormValid(isValid);
  }, [firstName, lastName, email, phone, address, digitalAddress, city, region]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!isFormValid) {
        toast({
            variant: "destructive",
            title: "Missing Information",
            description: "Please fill out all required fields.",
        });
        return;
    }

    if (!user || !firestore) {
      toast({ variant: 'destructive', title: 'Authentication Error', description: 'You must be logged in to create an order.' });
      return;
    }
    
    startTransition(async () => {
        const fullAddress = `${address}, ${city}, ${digitalAddress}, ${region}`;
        const customerFullName = `${firstName} ${lastName}`.trim();
        
        try {
          // 1. Create the order in the database.
          const newOrder = await createOrder(firestore, {
            userId: user.uid,
            customerName: customerFullName,
            email,
            address: fullAddress,
            items: cart,
            total: getCartTotal(),
          });

          // 2. Prepare customer info for the payment API.
          const customerInfo = {
              firstName: firstName,
              lastName: lastName,
              email: email,
              phone: phone,
          };

          // 3. Call the internal API to get the Expresspay redirect URL.
          const response = await fetch('/api/pay', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              order: newOrder,
              customerInfo,
            }),
          });

          const result = await response.json();

          if (response.ok && result.redirectUrl) {
              // 4. Redirect the user's browser to the Expresspay page.
              window.location.href = result.redirectUrl;
          } else {
              // Handle errors from our /api/pay endpoint.
              toast({
                  variant: "destructive",
                  title: "Payment Initialization Failed",
                  description: result.error || "Could not connect to the payment provider. Please try again.",
              });
          }
        } catch (error) {
            console.error("Failed to process order and initiate payment", error);
            toast({
              variant: "destructive",
              title: "Something went wrong",
              description: "We couldn't process your order. Please try again.",
          })
        }
    });
  }

  if (isUserLoading) {
      return (
        <div className="container mx-auto px-4 py-8 md:py-12 flex items-center justify-center h-[50vh]">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-muted-foreground">Checking authentication...</p>
            </div>
        </div>
      )
  }

  if (!user) {
    return (
       <div className="container mx-auto px-4 py-8 md:py-16 flex items-center justify-center">
        <Card className="max-w-md w-full text-center">
            <CardHeader>
                <div className="mx-auto bg-primary/10 rounded-full p-3 w-fit">
                    <Lock className="h-10 w-10 text-primary" />
                </div>
                <CardTitle className="text-3xl mt-4">Login to Checkout</CardTitle>
                <CardDescription className="text-lg text-muted-foreground">
                    Please log in or create an account to complete your purchase.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Button asChild size="lg" className="w-full">
                    <Link href="/login">Login</Link>
                </Button>
                <div className="text-center text-sm text-muted-foreground">
                    New here?{' '}
                    <Button variant="link" asChild className="p-0 h-auto font-semibold">
                        <Link href="/register">Create an account</Link>
                    </Button>
                </div>
            </CardContent>
        </Card>
      </div>
    )
  }


  if (!cart || cart.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8 md:py-12 text-center">
        <ShoppingCart className="mx-auto h-16 w-16 text-muted-foreground" />
        <h1 className="mt-4 text-2xl font-semibold">Your Cart is Empty</h1>
        <p className="mt-2 text-muted-foreground">Add some products to your cart before checking out.</p>
        <Button asChild className="mt-6">
          <Link href="/products">Browse Products</Link>
        </Button>
      </div>
    )
  }
  
  const totalPrice = getCartTotal();

  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <Link href="/cart" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="w-4 h-4" />
        Back to Cart
      </Link>
      <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-8">Checkout</h1>

      <div className="grid md:grid-cols-3 gap-8">
        <form className="md:col-span-2 space-y-8" onSubmit={handleSubmit}>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Truck className="w-5 h-5" /> Shipping Information</CardTitle>
              <CardDescription>All fields are mandatory</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input id="firstName" name="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} required disabled={isProcessing} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input id="lastName" name="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} required disabled={isProcessing} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email for Order Updates</Label>
                <Input id="email" name="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required disabled={isProcessing} />
              </div>
               <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" name="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+233 12 345 6789" required disabled={isProcessing} />
              </div>
               <div className="space-y-2">
                <Label htmlFor="region">Region</Label>
                <Select name="region" required onValueChange={setRegion} value={region} disabled={isProcessing}>
                    <SelectTrigger>
                        <SelectValue placeholder="Select your region" />
                    </SelectTrigger>
                    <SelectContent>
                        {ghanaRegions.map((region) => (
                            <SelectItem key={region} value={region}>
                                {region}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
              </div>
              <div className="md:col-span-2 space-y-2">
                <Label htmlFor="address">Address</Label>
                <Input id="address" name="address" value={address} onChange={(e) => setAddress(e.target.value)} placeholder="123 Main St, Apt 4B" required disabled={isProcessing} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" name="city" value={city} onChange={(e) => setCity(e.target.value)} placeholder="Accra" required disabled={isProcessing} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="digitalAddress">Digital Address</Label>
                <Input id="digitalAddress" name="digitalAddress" value={digitalAddress} onChange={(e) => setDigitalAddress(e.target.value)} placeholder="GA-123-4567" required disabled={isProcessing} />
              </div>
            </CardContent>
          </Card>

           <Button type="submit" size="lg" className="w-full" disabled={!isFormValid || isProcessing}>
            {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Lock className="mr-2 h-4 w-4" />}
            {isProcessing ? 'Processing...' : 'Confirm & Pay with Expresspay'}
          </Button>
        </form>

        <div className="md:col-span-1">
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {cart.map(({product, quantity}) => {
                const effectivePrice = getItemPrice(product, quantity);
                return (
                <div key={product.id} className="flex items-center gap-4">
                  <Image
                    src={product.images[0]}
                    alt={product.name}
                    width={64}
                    height={64}
                    className="rounded-md border object-cover"
                    data-ai-hint="product image"
                  />
                  <div>
                    <h3 className="font-semibold">{product.name}</h3>
                    <p className="text-sm text-muted-foreground">Quantity: {quantity}</p>
                  </div>
                  <p className="ml-auto font-semibold">{formatGHS(effectivePrice * quantity, product.currency)}</p>
                </div>
              )})}
            </CardContent>
            <CardFooter className="flex flex-col items-stretch gap-2 border-t pt-4">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>{formatGHS(getCartTotal(), 'GHS')}</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2">
                <span>Pre-order Total</span>
                <span>{formatGHS(totalPrice, 'GHS')}</span>
              </div>
              <p className="text-xs text-muted-foreground mt-2">You will be charged the pre-order amount when the item is ready to ship. Shipping costs will be calculated and billed separately upon local arrival.</p>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  )
}
