'use client';

import Link from 'next/link';
import Image from 'next/image';
import { doc } from 'firebase/firestore';
import { FileText, Shield, CreditCard, RotateCcw, Pencil } from 'lucide-react';
import { useFirestore, useDoc, useMemoFirebase, useUser } from '@/firebase';
import { ADMIN_EMAIL } from '@/lib/config';
import { DEFAULT_POLICIES, POLICY_META } from '@/lib/default-policies';
import type { SitePolicy, SitePolicySlug } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface PolicyPageClientProps {
  slug: SitePolicySlug;
}

const ICONS: Record<SitePolicySlug, React.ElementType> = {
  'terms-of-use': FileText,
  'privacy-policy': Shield,
  'mode-of-payments': CreditCard,
  'refund-policy': RotateCcw,
};

export function PolicyPageClient({ slug }: PolicyPageClientProps) {
  const firestore = useFirestore();
  const { user } = useUser();
  const isAdmin = user?.email === ADMIN_EMAIL;

  const policyRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'sitePolicies', slug);
  }, [firestore, slug]);

  const { data: savedPolicy } = useDoc<SitePolicy>(policyRef);
  const policy = savedPolicy || DEFAULT_POLICIES[slug];
  const meta = POLICY_META[slug];
  const Icon = ICONS[slug];

  const formattedDate = (() => {
    const parsed = new Date(policy.updatedAt);
    if (Number.isNaN(parsed.getTime())) {
      return new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    }
    return parsed.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  })();

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-4xl">
      <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            {policy.title}
          </h1>
          <p className="text-muted-foreground mt-1">{policy.subtitle}</p>
        </div>

        {isAdmin && (
          <Button asChild size="sm" variant="outline" className="gap-2 shrink-0">
            <Link href={`/admin/policies?page=${slug}`}>
              <Pencil className="h-4 w-4 text-primary" />
              Edit Page
            </Link>
          </Button>
        )}
      </header>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="bg-primary/10 p-3 rounded-full shrink-0">
              <Icon className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle>{meta.cardTitle}</CardTitle>
              <CardDescription>Last updated: {formattedDate}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="text-muted-foreground space-y-6 pt-6">
          {slug === 'mode-of-payments' && (
            <div className="flex flex-wrap items-center gap-6 p-4 rounded-lg bg-muted/30 border">
              <Image
                src="/mtn-logo.png"
                alt="MTN Mobile Money"
                width={90}
                height={50}
                className="object-contain"
              />
              <Image
                src="/telecel-logo.png"
                alt="Telecel Cash"
                width={80}
                height={40}
                className="object-contain"
              />
              <div className="flex items-center gap-2 text-xs text-muted-foreground sm:ml-auto">
                <span>Secured by</span>
                <Image
                  src="/expresspay-logo.png"
                  alt="expressPay"
                  width={120}
                  height={32}
                  className="object-contain"
                />
              </div>
            </div>
          )}

          {policy.intro && (
            <p className="whitespace-pre-line leading-relaxed">{policy.intro}</p>
          )}

          <div className="space-y-5">
            {policy.sections.map((section, idx) => (
              <div key={`${slug}-section-${idx}`} className="space-y-2">
                <h2 className="font-semibold text-base text-foreground">
                  {section.heading}
                </h2>
                <p className="whitespace-pre-line leading-relaxed">
                  {section.body}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
