
'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Shield, Loader2 } from 'lucide-react';
import { ADMIN_EMAIL } from '@/lib/config';

interface AdminAuthGuardProps {
    children: React.ReactNode;
}

export function AdminAuthGuard({ children }: AdminAuthGuardProps) {
    const { user, isUserLoading } = useUser();
    const router = useRouter();
    const isAdmin = user?.email === ADMIN_EMAIL;

    useEffect(() => {
        if (!isUserLoading && !isAdmin) {
            router.push('/');
        }
    }, [user, isUserLoading, isAdmin, router]);

    if (isUserLoading || !user) {
        return (
            <div className="container mx-auto px-4 py-8 md:py-12">
                <div className="flex items-center justify-center h-64">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </div>
        );
    }

    if (!isAdmin) {
        return (
            <div className="container mx-auto px-4 py-8 md:py-12">
                <Alert variant="destructive" className="max-w-lg mx-auto">
                    <Shield className="h-4 w-4" />
                    <AlertTitle>Access Denied</AlertTitle>
                    <AlertDescription>
                        You do not have permission to view this page. You will be redirected.
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    return <>{children}</>;
}
