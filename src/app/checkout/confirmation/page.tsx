
import { Suspense } from 'react';
import { ConfirmationPageContents } from '@/components/confirmation-page-contents';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

function ConfirmationSkeleton() {
  return (
    <Card className="max-w-lg w-full text-center">
      <CardHeader>
        <div className="mx-auto bg-gray-200 dark:bg-gray-700 rounded-full p-3 w-fit">
          <Loader2 className="h-10 w-10 text-gray-500 animate-spin" />
        </div>
        <CardTitle className="text-3xl mt-4">Confirming your order...</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="h-12 bg-muted/50 rounded-lg animate-pulse" />
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <div className="h-11 w-40 bg-muted rounded-md animate-pulse" />
          <div className="h-11 w-40 bg-muted rounded-md animate-pulse" />
        </div>
      </CardContent>
    </Card>
  );
}

export default function ConfirmationPage() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-16 flex items-center justify-center">
      <Suspense fallback={<ConfirmationSkeleton />}>
        <ConfirmationPageContents />
      </Suspense>
    </div>
  );
}
