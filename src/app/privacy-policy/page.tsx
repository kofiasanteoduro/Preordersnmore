
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Shield } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-4xl">
      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Privacy Policy</h1>
        <p className="text-muted-foreground">How we handle your data.</p>
      </header>

      <Card>
        <CardHeader>
            <div className="flex items-center gap-4">
                <div className="bg-primary/10 p-3 rounded-full">
                    <Shield className="h-6 w-6 text-primary" />
                </div>
                <div>
                    <CardTitle>Privacy Policy</CardTitle>
                    <CardDescription>Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</CardDescription>
                </div>
            </div>
        </CardHeader>
        <CardContent className="text-muted-foreground space-y-4 pt-6">
          <p>
            Your privacy is important to us. It is Pre-orders N More's policy to respect your privacy regarding any information we may collect from you across our website.
          </p>
          
          <div className="space-y-2">
            <h3 className="font-semibold text-foreground">1. Information We Collect</h3>
            <p>
              We only ask for personal information when we truly need it to provide a service to you. We collect it by fair and lawful means, with your knowledge and consent. We also let you know why we’re collecting it and how it will be used. The information we collect includes your name, email address, and shipping address for order fulfillment.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-foreground">2. How We Use Your Information</h3>
            <p>
             We use the information we collect to process your pre-orders, communicate with you about your order status, and provide customer support. We do not share your personally identifying information with third-parties, except where required by law.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-foreground">3. Data Security</h3>
            <p>
              We take security seriously and take reasonable precautions to protect your personal information from loss, theft, and unauthorized access.
            </p>
          </div>

           <div className="space-y-2">
            <h3 className="font-semibold text-foreground">4. Cookies</h3>
            <p>
             We use cookies to store information about your session (referrer, landing page, etc), and to manage your cart. It is necessary to accept cookies to use the store.
            </p>
          </div>

        </CardContent>
      </Card>
    </div>
  );
}

    