
import { Lightbulb } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

export default function DiscoverPage() {
  return (
    <div className="container mx-auto px-4 py-8 md:py-12">
      <header className="text-center mb-8 md:mb-12">
        <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-4">
          <Lightbulb className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">Discover Your Next Favorite Thing</h1>
        <p className="mt-3 text-lg text-muted-foreground max-w-2xl mx-auto">
          Not sure what you're looking for? Describe an idea, a concept, or a product you wish existed, and let our AI suggest what to pre-order.
        </p>
      </header>
      
      <div className="max-w-2xl mx-auto">
        <Card className="text-center">
            <CardHeader>
                <CardTitle>Coming Soon!</CardTitle>
                <CardDescription>
                    Our AI-powered product suggestion tool is temporarily unavailable. We're working on bringing it back better than ever!
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">Please check back later.</p>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
