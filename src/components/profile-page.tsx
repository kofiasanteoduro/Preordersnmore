

'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useAuth as useFirebaseAuth } from '@/firebase';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { User, Shield, Loader2, LogOut } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { ADMIN_EMAIL } from '@/lib/config';

export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const auth = useFirebaseAuth();
  const router = useRouter();
  const isAdmin = user?.email === ADMIN_EMAIL;

  React.useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);
  
  if (isUserLoading || !user) {
    return (
        <div className="container mx-auto px-4 py-8 md:py-12">
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        </div>
    );
  }

  const handleLogout = () => {
    auth.signOut();
    router.push('/');
  }

  return (
    <div className="container mx-auto px-4 py-8 md:py-12 max-w-2xl">
      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">My Profile</h1>
        <p className="text-muted-foreground">View and manage your account details.</p>
      </header>
      
      <Card>
        <CardHeader className="flex flex-row items-center gap-4">
            <Avatar className="h-20 w-20">
                <AvatarFallback className="text-3xl">
                    {user.displayName?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()}
                </AvatarFallback>
            </Avatar>
            <div>
                <CardTitle className="text-2xl">{user.displayName || 'User'}</CardTitle>
                <CardDescription>{user.email}</CardDescription>
            </div>
             {isAdmin && (
                <div className="ml-auto" title="Administrator">
                    <Shield className="h-6 w-6 text-primary" />
                </div>
             )}
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
            <div className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" value={user.displayName || ''} readOnly />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="email">Email Address</Label>
                    <Input id="email" type="email" value={user.email || ''} readOnly />
                </div>
            </div>
            <Button variant="outline" onClick={() => alert("This feature is coming soon!")}>Edit Profile</Button>
             <div className="border-t pt-6">
                <Button variant="destructive" onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                </Button>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
