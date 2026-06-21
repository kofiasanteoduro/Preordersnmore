
'use client';

import React from 'react';
import Link from 'next/link';
import type { ChatSession } from '@/lib/types';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { AdminAuthGuard } from '@/components/admin-auth-guard';

export default function ChatHistoryPage() {
    const firestore = useFirestore();
    
    const chatSessionsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, 'chatSessions'), orderBy('startTime', 'desc'));
    }, [firestore]);

    const { data: chatSessions, isLoading } = useCollection<ChatSession>(chatSessionsQuery);


  return (
    <AdminAuthGuard>
      <div className="container mx-auto px-4 py-8 md:py-12">
        <Link href="/admin" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to Admin Dashboard
        </Link>
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Chat History</h1>
          <p className="text-muted-foreground">Review conversations with the AI support assistant.</p>
        </header>
        
        <Card>
          <CardHeader>
            <CardTitle>All Conversations</CardTitle>
            <CardDescription>{isLoading ? "Loading..." : `${chatSessions?.length || 0} conversations found.`}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Session ID</TableHead>
                    <TableHead>Start Time</TableHead>
                    <TableHead className="text-center">Messages</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                     <TableRow>
                        <TableCell colSpan={4} className="h-24 text-center">
                          <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary" />
                        </TableCell>
                      </TableRow>
                  ) : chatSessions && chatSessions.length > 0 ? (
                      chatSessions.map((session) => (
                      <TableRow key={session.id}>
                          <TableCell className="font-mono">{session.id}</TableCell>
                          <TableCell>{new Date(session.startTime).toLocaleString()}</TableCell>
                          <TableCell className="text-center">{session.messages.length}</TableCell>
                          <TableCell className="text-right">
                          <Button asChild size="sm" variant="outline">
                              <Link href={`/admin/chat-history/${session.id}`}>
                                  View Transcript <ArrowRight className="ml-2 h-4 w-4" />
                              </Link>
                          </Button>
                          </TableCell>
                      </TableRow>
                      ))
                  ) : (
                      <TableRow>
                          <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                              No chat sessions found.
                          </TableCell>
                      </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminAuthGuard>
  );
}
