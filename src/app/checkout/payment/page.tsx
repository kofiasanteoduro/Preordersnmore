'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function DeprecatedPaymentPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect users away from this obsolete page.
    router.replace('/checkout');
  }, [router]);

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 flex items-center justify-center h-[50vh]">
        <Card className="max-w-md w-full text-center">
            <CardHeader>
                <CardTitle>Redirecting...</CardTitle>
                <CardDescription>This page is no longer in use. Redirecting you to the checkout page.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </CardContent>
        </Card>
    </div>
  );
}
