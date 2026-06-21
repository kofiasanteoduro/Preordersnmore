

'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useUser, useAuth as useFirebaseAuth } from '@/firebase'
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth'
import React, { useEffect } from 'react'
import { Check } from 'lucide-react'

export default function RegisterPage() {
  const { user, isUserLoading } = useUser()
  const auth = useFirebaseAuth()
  const router = useRouter()
  const [error, setError] = React.useState<string | null>(null)
  const [password, setPassword] = React.useState('')
  const [confirmPassword, setConfirmPassword] = React.useState('')

  const passwordsMatch = password && confirmPassword && password === confirmPassword;

  useEffect(() => {
    if (user) {
      router.push('/')
    }
  }, [user, router])

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    const formData = new FormData(event.currentTarget)
    const name = formData.get('name') as string
    const email = formData.get('email') as string
    const currentPassword = formData.get('password') as string
    const currentConfirmPassword = formData.get('confirmPassword') as string

    if (!name || !email || !currentPassword || !currentConfirmPassword) {
      setError('Please fill in all fields.')
      return
    }

    if (currentPassword !== currentConfirmPassword) {
      setError('Passwords do not match.')
      return
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, currentPassword)
      if (userCredential.user) {
        await updateProfile(userCredential.user, {
            displayName: name
        });
      }
      // The onAuthStateChanged listener in FirebaseProvider will handle the redirect
    } catch (err: any) {
        if (err.code === 'auth/email-already-in-use') {
            setError('This email address is already in use.');
        } else if (err.code === 'auth/weak-password') {
            setError('The password is too weak. Please choose a stronger password.');
        } else {
            setError('An unknown error occurred. Please try again later.');
        }
        console.error(err);
    }
  }

  if (isUserLoading || user) {
    return <div>Loading...</div>
  }

  return (
    <div className="container mx-auto flex h-full items-center justify-center py-12">
      <Card className="mx-auto max-w-sm">
        <CardHeader>
          <CardTitle className="text-xl">Sign Up</CardTitle>
          <CardDescription>
            Enter your information to create an account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" placeholder="Max Robinson" required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="m@example.com"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                name="password" 
                type="password" 
                required 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="grid gap-2 relative">
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <Input 
                id="confirmPassword" 
                name="confirmPassword" 
                type="password" 
                required 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
              {passwordsMatch && (
                <div className="absolute inset-y-0 right-3 flex items-center pt-7">
                  <Check className="h-5 w-5 text-green-500" />
                </div>
              )}
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full">
              Create an account
            </Button>
          </form>
          <div className="mt-4 text-center text-sm">
            Already have an account?{' '}
            <Link href="/login" className="underline">
              Login
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
