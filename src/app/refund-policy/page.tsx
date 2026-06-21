
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { FileText } from 'lucide-react';

export default function RefundPolicyPage() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-4xl">
      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Refund Policy</h1>
        <p className="text-muted-foreground">Our policy on refunds for pre-ordered items.</p>
      </header>

      <Card>
        <CardHeader>
            <div className="flex items-center gap-4">
                <div className="bg-primary/10 p-3 rounded-full">
                    <FileText className="h-6 w-6 text-primary" />
                </div>
                <div>
                    <CardTitle>Pre-order Refunds</CardTitle>
                    <CardDescription>Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</CardDescription>
                </div>
            </div>
        </CardHeader>
        <CardContent className="text-muted-foreground space-y-4 pt-6">
          <p>
            At Abenadede Ventures, we specialize in offering products on a pre-order basis. This model allows us to bring you the latest and most innovative products. Please read our refund policy carefully.
          </p>
          
          <div className="space-y-2">
            <h3 className="font-semibold text-foreground">1. Pre-order Cancellation</h3>
            <p>
              You may cancel your pre-order for a full refund at any time before the shipping payment has been requested. Once we notify you that the item is ready to ship and have requested the final shipping payment, the pre-order can no longer be canceled.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-foreground">2. Damaged or Defective Items</h3>
            <p>
              If you receive an item that is damaged or defective, please contact our customer support within 7 days of delivery. We will work with you to arrange for a replacement or a full refund, including any shipping costs paid. We may require photo evidence of the damage.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-semibold text-foreground">3. Final Sale</h3>
            <p>
              Once an item has been shipped and delivered in good condition, the sale is considered final. We do not accept returns or exchanges for reasons other than damage or defect upon arrival. This is due to the nature of the pre-order model where stock is specifically allocated to fulfill initial orders.
            </p>
          </div>

           <div className="space-y-2">
            <h3 className="font-semibold text-foreground">4. Contact Us</h3>
            <p>
              For any questions regarding our refund policy, please contact our support team through the chat widget on our website.
            </p>
          </div>

        </CardContent>
      </Card>
    </div>
  );
}
