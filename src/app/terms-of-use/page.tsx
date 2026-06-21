
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FileText } from 'lucide-react';

export default function TermsOfUsePage() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-4xl">
      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Terms of Use</h1>
        <p className="text-muted-foreground">The terms and conditions for using our website.</p>
      </header>

      <Card>
        <CardHeader>
            <div className="flex items-center gap-4">
                <div className="bg-primary/10 p-3 rounded-full">
                    <FileText className="h-6 w-6 text-primary" />
                </div>
                <div>
                    <CardTitle>Terms of Use</CardTitle>
                    <CardDescription>Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</CardDescription>
                </div>
            </div>
        </CardHeader>
        <CardContent className="text-muted-foreground space-y-4 pt-6">
          <p>
            Welcome to Pre-orders N More. By accessing or using our website, you agree to be bound by these terms of use ("Terms"). If you disagree with any part of the terms, then you may not access the Service.
          </p>
          
          <div className="space-y-2">
            <h3 className="font-semibold text-foreground">1. Accounts</h3>
            <p>
              When you create an account with us, you must provide us information that is accurate, complete, and current at all times. Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account on our Service.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-foreground">2. Pre-Orders and Payment</h3>
            <p>
              Our store operates on a pre-order basis. You will be charged the initial product price upon placing a pre-order. Shipping costs are calculated and billed separately when the item is ready to ship. All payments are processed securely.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-foreground">3. Intellectual Property</h3>
            <p>
              The Service and its original content, features and functionality are and will remain the exclusive property of Pre-orders N More and its licensors.
            </p>
          </div>

           <div className="space-y-2">
            <h3 className="font-semibold text-foreground">4. Links To Other Web Sites</h3>
            <p>
              Our Service may contain links to third-party web sites or services that are not owned or controlled by Pre-orders N More. We have no control over, and assume no responsibility for, the content, privacy policies, or practices of any third party web sites or services.
            </p>
          </div>
          
           <div className="space-y-2">
            <h3 className="font-semibold text-foreground">5. Changes</h3>
            <p>
              We reserve the right, at our sole discretion, to modify or replace these Terms at any time. We will try to provide at least 30 days' notice prior to any new terms taking effect.
            </p>
          </div>

        </CardContent>
      </Card>
    </div>
  );
}

    