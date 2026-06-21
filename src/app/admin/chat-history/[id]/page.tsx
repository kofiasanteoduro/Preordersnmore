'use client';

import React, { useEffect, useRef, useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { notFound, useParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Bot, User as UserIcon, ArrowLeft, Loader2, Trash2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { AdminAuthGuard } from '@/components/admin-auth-guard';
import type { ChatSession } from '@/lib/types';
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';

export default function ChatTranscriptPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const firestore = useFirestore();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [isDeleting, startDeleteTransition] = useTransition();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState<number | null>(null);
  const { toast } = useToast();

  const sessionRef = useMemoFirebase(() => {
    if (!firestore || !id) return null;
    return doc(firestore, 'chatSessions', id);
  }, [firestore, id]);

  const { data: session, isLoading, error } = useDoc<ChatSession>(sessionRef);

  useEffect(() => {
    // This now correctly waits for loading to finish before checking for an error or missing data.
    if (!isLoading && (error || !session)) {
      notFound();
    }
  }, [isLoading, error, session]);

  useEffect(() => {
    if (scrollAreaRef.current) {
        const scrollViewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
        if(scrollViewport) {
            setTimeout(() => {
                scrollViewport.scrollTop = scrollViewport.scrollHeight;
            }, 100);
        }
    }
  }, [session]);

  const openDeleteDialog = (index: number) => {
    setMessageToDelete(index);
    setDialogOpen(true);
  };

  const handleDeleteMessage = () => {
    if (messageToDelete === null || !sessionRef || !session) return;

    startDeleteTransition(async () => {
      const updatedMessages = session.messages.filter((_, index) => index !== messageToDelete);
      try {
        await updateDoc(sessionRef, { messages: updatedMessages });
        toast({
          title: 'Message Deleted',
          description: 'The message has been removed from the transcript.',
        });
      } catch (err: any) {
        toast({
          variant: 'destructive',
          title: 'Error Deleting Message',
          description: err.message || 'An unknown error occurred.',
        });
      } finally {
        setDialogOpen(false);
        setMessageToDelete(null);
      }
    });
  };

  if (isLoading || !session) {
    return (
        <AdminAuthGuard>
            <div className="container mx-auto px-4 py-8 md:py-12 flex justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        </AdminAuthGuard>
    )
  }

  return (
    <AdminAuthGuard>
      <div className="container mx-auto px-4 py-8 md:py-12">
        <Link href="/admin/chat-history" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="w-4 h-4" />
          Back to Chat History
        </Link>
        
        <Card className="max-w-3xl mx-auto">
          <CardHeader>
              <CardTitle>Chat Transcript</CardTitle>
              <CardDescription>
                  Session ID: <span className="font-mono">{session.id}</span>
                  <br />
                  Started at: {new Date(session.startTime).toLocaleString()}
              </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
              <ScrollArea className="h-[60vh] border-t" ref={scrollAreaRef}>
                  <div className="p-4 space-y-1">
                  {session.messages.map((message, index) => (
                    <div
                      key={index}
                      className={cn(
                        'flex items-start gap-3 group relative py-2',
                        message.role === 'user' ? 'justify-end' : 'justify-start'
                      )}
                    >
                      {message.role === 'model' && (
                        <Avatar className="h-8 w-8">
                          <AvatarFallback><Bot className="h-5 w-5"/></AvatarFallback>
                        </Avatar>
                      )}
                      <div
                        className={cn(
                          'rounded-lg px-4 py-2 max-w-[80%]',
                          message.role === 'user'
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        )}
                      >
                        {message.content}
                      </div>
                      {message.role === 'user' && (
                        <Avatar className="h-8 w-8">
                          <AvatarFallback><UserIcon className="h-5 w-5"/></AvatarFallback>
                        </Avatar>
                      )}
                       <div className={cn(
                        "absolute top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity",
                        message.role === 'user' ? 'left-2' : 'right-2'
                       )}>
                        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => openDeleteDialog(index)}>
                            <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                       </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
          </CardContent>
        </Card>
      </div>
      <AlertDialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the message from the chat history. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteMessage} disabled={isDeleting} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminAuthGuard>
  );
}
