
'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth as useFirebaseAuth } from '@/firebase';
import { sendPasswordResetEmail } from 'firebase/auth';
import React, { useTransition, useState } from 'react';
import { Loader2, Mail } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function ForgotPasswordPage() {
  const auth = useFirebaseAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [isPending, startTransition] = useTransition();
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email) {
      toast({
        variant: 'destructive',
        title: 'Email required',
        description: 'Please enter your email address.',
      });
      return;
    }

    startTransition(() => {
      sendPasswordResetEmail(auth, email)
        .then(() => {
          setSubmitted(true);
        })
        .catch((error) => {
          // We still show the success message to prevent user enumeration attacks
          console.error('Password reset error:', error);
          setSubmitted(true);
        });
    });
  };

  return (
    <div className="container mx-auto flex h-full items-center justify-center py-12">
      <Card className="mx-auto max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">Forgot Password</CardTitle>
          <CardDescription>
            {submitted
              ? "If an account exists for that email, a password reset link has been sent."
              : "Enter your email and we'll send you a link to reset your password."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {submitted ? (
             <div className="flex flex-col items-center justify-center text-center space-y-4">
                <Mail className="h-12 w-12 text-primary"/>
                <p className="text-muted-foreground">Please check your inbox (and spam folder) for the reset link.</p>
                <Button asChild className="w-full">
                    <Link href="/login">Back to Login</Link>
                </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="m@example.com"
                  required
                  disabled={isPending}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Send Reset Link
              </Button>
            </form>
          )}
          {!submitted && (
            <div className="mt-4 text-center text-sm">
                <Link href="/login" className="underline">
                    Remembered your password? Login
                </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
