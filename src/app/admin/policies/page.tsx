'use client';

import { Suspense, useEffect, useState, useTransition } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { doc, setDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  Shield,
  CreditCard,
  RotateCcw,
  Plus,
  Trash2,
  Save,
  Loader2,
} from 'lucide-react';
import { AdminAuthGuard } from '@/components/admin-auth-guard';
import { useAuth, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import {
  DEFAULT_POLICIES,
  POLICY_META,
  POLICY_SLUGS,
} from '@/lib/default-policies';
import type { PolicySection, SitePolicy, SitePolicySlug } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

const ICONS: Record<SitePolicySlug, React.ElementType> = {
  'terms-of-use': FileText,
  'privacy-policy': Shield,
  'mode-of-payments': CreditCard,
  'refund-policy': RotateCcw,
};

function isValidSlug(value: string | null): value is SitePolicySlug {
  return !!value && POLICY_SLUGS.includes(value as SitePolicySlug);
}

function PoliciesEditorInner() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get('page');
  const [activeSlug, setActiveSlug] = useState<SitePolicySlug>(
    isValidSlug(initialParam) ? initialParam : 'terms-of-use'
  );

  const firestore = useFirestore();
  const auth = useAuth();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();

  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [intro, setIntro] = useState('');
  const [sections, setSections] = useState<PolicySection[]>([]);

  const policyRef = useMemoFirebase(() => {
    if (!firestore) return null;
    return doc(firestore, 'sitePolicies', activeSlug);
  }, [firestore, activeSlug]);

  const { data: savedPolicy, isLoading } = useDoc<SitePolicy>(policyRef);

  useEffect(() => {
    if (isValidSlug(initialParam)) {
      setActiveSlug(initialParam);
    }
  }, [initialParam]);

  useEffect(() => {
    const source = savedPolicy || DEFAULT_POLICIES[activeSlug];
    setTitle(source.title);
    setSubtitle(source.subtitle);
    setIntro(source.intro);
    setSections(source.sections.map((s) => ({ heading: s.heading, body: s.body })));
  }, [activeSlug, savedPolicy]);

  const handleSectionChange = (
    index: number,
    field: keyof PolicySection,
    value: string
  ) => {
    setSections((prev) =>
      prev.map((sec, idx) => (idx === index ? { ...sec, [field]: value } : sec))
    );
  };

  const handleAddSection = () => {
    if (sections.length >= 30) {
      toast({
        variant: 'destructive',
        title: 'Section Limit Reached',
        description: 'You can add up to 30 sections per policy page.',
      });
      return;
    }
    setSections((prev) => [
      ...prev,
      { heading: `${prev.length + 1}. New Section`, body: '' },
    ]);
  };

  const handleRemoveSection = (index: number) => {
    setSections((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleResetToDefault = () => {
    const def = DEFAULT_POLICIES[activeSlug];
    setTitle(def.title);
    setSubtitle(def.subtitle);
    setIntro(def.intro);
    setSections(def.sections.map((s) => ({ heading: s.heading, body: s.body })));
    toast({
      title: 'Defaults Loaded',
      description: 'Default text loaded into the editor. Click Save Changes to publish it.',
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firestore) return;

    const cleanTitle = title.trim();
    if (!cleanTitle) {
      toast({
        variant: 'destructive',
        title: 'Title Required',
        description: 'Please enter a page title before saving.',
      });
      return;
    }

    const cleanedSections = sections
      .map((s) => ({
        heading: s.heading.trim().slice(0, 200),
        body: s.body.trim().slice(0, 10000),
      }))
      .filter((s) => s.heading.length > 0 || s.body.length > 0)
      .slice(0, 30);

    const payload: SitePolicy = {
      id: activeSlug,
      title: cleanTitle.slice(0, 150),
      subtitle: subtitle.trim().slice(0, 300),
      intro: intro.trim().slice(0, 5000),
      sections: cleanedSections,
      updatedAt: new Date().toISOString(),
    };

    startTransition(async () => {
      const path = `sitePolicies/${activeSlug}`;
      try {
        await setDoc(doc(firestore, 'sitePolicies', activeSlug), payload);
        toast({
          title: 'Policy Updated',
          description: `"${payload.title}" has been saved and published.`,
        });
      } catch (error) {
        const errInfo = {
          error: error instanceof Error ? error.message : String(error),
          operationType: 'write',
          path,
          authInfo: {
            userId: auth?.currentUser?.uid,
            email: auth?.currentUser?.email,
            emailVerified: auth?.currentUser?.emailVerified,
            isAnonymous: auth?.currentUser?.isAnonymous,
            tenantId: auth?.currentUser?.tenantId,
            providerInfo:
              auth?.currentUser?.providerData?.map((provider) => ({
                providerId: provider.providerId,
                email: provider.email,
              })) || [],
          },
        };
        console.error('Firestore Error: ', JSON.stringify(errInfo));
        toast({
          variant: 'destructive',
          title: 'Save Failed',
          description:
            error instanceof Error
              ? error.message
              : 'Could not save policy changes.',
        });
      }
    });
  };

  const activeMeta = POLICY_META[activeSlug];

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/admin"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Admin Dashboard
        </Link>

        <Button asChild size="sm" variant="outline" className="gap-1.5">
          <Link href={activeMeta.href} target="_blank">
            View Live Page
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </Button>
      </div>

      <header className="space-y-1">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
          Store Policies & Pages
        </h1>
        <p className="text-muted-foreground">
          Update Terms of Service, Privacy Policy, Mode of Payments, and Refund and Returns Policy at any time.
        </p>
      </header>

      <Tabs
        value={activeSlug}
        onValueChange={(value) => {
          if (isValidSlug(value)) setActiveSlug(value);
        }}
      >
        <TabsList className="grid grid-cols-2 md:grid-cols-4 h-auto gap-1 p-1 w-full">
          {POLICY_SLUGS.map((slug) => {
            const Icon = ICONS[slug];
            return (
              <TabsTrigger
                key={slug}
                value={slug}
                className="flex items-center gap-1.5 py-2 text-xs sm:text-sm"
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{POLICY_META[slug].label}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      <form onSubmit={handleSave}>
        <Card>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-4">
            <div>
              <CardTitle>{activeMeta.label}</CardTitle>
              <CardDescription>
                {savedPolicy
                  ? `Last saved on ${new Date(savedPolicy.updatedAt).toLocaleString()}`
                  : 'Currently using default template. Save changes to store your custom version.'}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResetToDefault}
                disabled={isPending || isLoading}
              >
                <RotateCcw className="h-4 w-4 mr-1.5" />
                Load Default
              </Button>
              <Button type="submit" size="sm" disabled={isPending || isLoading}>
                {isPending ? (
                  <Loader2 className="h-4 w-4 mr-1.5 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 mr-1.5" />
                )}
                Save Changes
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : (
              <>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="policy-title">Page Title</Label>
                    <Input
                      id="policy-title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      maxLength={150}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="policy-subtitle">Subtitle</Label>
                    <Input
                      id="policy-subtitle"
                      value={subtitle}
                      onChange={(e) => setSubtitle(e.target.value)}
                      maxLength={300}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="policy-intro">Introduction Paragraph</Label>
                  <Textarea
                    id="policy-intro"
                    value={intro}
                    onChange={(e) => setIntro(e.target.value)}
                    rows={3}
                    maxLength={5000}
                    placeholder="Opening overview shown at the top of the page..."
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b pb-2">
                    <h3 className="font-semibold text-base">Sections</h3>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleAddSection}
                      disabled={sections.length >= 30}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Section
                    </Button>
                  </div>

                  {sections.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-6 border border-dashed rounded-lg">
                      No sections yet. Click &quot;Add Section&quot; to add content blocks.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {sections.map((section, idx) => (
                        <div
                          key={`${activeSlug}-edit-section-${idx}`}
                          className="p-4 border rounded-lg bg-muted/20 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <Label
                              htmlFor={`section-heading-${idx}`}
                              className="text-xs uppercase tracking-wider text-muted-foreground"
                            >
                              Section {idx + 1}
                            </Label>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveSection(idx)}
                              className="h-7 px-2 text-destructive hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-3.5 w-3.5 mr-1" />
                              Remove
                            </Button>
                          </div>
                          <Input
                            id={`section-heading-${idx}`}
                            value={section.heading}
                            onChange={(e) =>
                              handleSectionChange(idx, 'heading', e.target.value)
                            }
                            maxLength={200}
                            placeholder="Section heading"
                          />
                          <Textarea
                            id={`section-body-${idx}`}
                            value={section.body}
                            onChange={(e) =>
                              handleSectionChange(idx, 'body', e.target.value)
                            }
                            rows={4}
                            maxLength={10000}
                            placeholder="Section content..."
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-end pt-4 border-t">
                  <Button type="submit" disabled={isPending}>
                    {isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4 mr-2" />
                    )}
                    Save Changes
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </form>
    </div>
  );
}

export default function AdminPoliciesPage() {
  return (
    <AdminAuthGuard>
      <Suspense
        fallback={
          <div className="container mx-auto px-4 py-16 flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        }
      >
        <PoliciesEditorInner />
      </Suspense>
    </AdminAuthGuard>
  );
}
