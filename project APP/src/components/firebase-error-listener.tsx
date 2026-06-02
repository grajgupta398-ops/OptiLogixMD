'use client';

import React, { useEffect, useState } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
} from '@/components/ui/alert-dialog';

export function FirebaseErrorListener() {
  const [error, setError] = useState<FirestorePermissionError | null>(null);

  useEffect(() => {
    const handler = (err: FirestorePermissionError) => {
      setError(err);
    };

    errorEmitter.on('permission-error', handler);
    return () => errorEmitter.off('permission-error', handler);
  }, []);

  if (!error) return null;

  return (
    <AlertDialog open={!!error} onOpenChange={() => setError(null)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Security Rules Error</AlertDialogTitle>
          <AlertDialogDescription className="space-y-2">
            <p>
              Your request to <strong>{error.context.operation}</strong> at{' '}
              <code>{error.context.path}</code> was denied by Firestore Security
              Rules.
            </p>
            {error.context.requestResourceData && (
              <div className="mt-2">
                <p className="text-xs font-bold uppercase text-muted-foreground">
                  Data sent:
                </p>
                <pre className="mt-1 max-h-40 overflow-auto rounded bg-slate-100 p-2 text-[10px]">
                  {JSON.stringify(error.context.requestResourceData, null, 2)}
                </pre>
              </div>
            )}
            <p className="text-xs text-muted-foreground pt-2">
              Please ensure your Firebase Security Rules allow this operation. This usually happens if you haven't deployed rules yet or if the rules are too restrictive.
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction onClick={() => setError(null)}>
            Dismiss
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}