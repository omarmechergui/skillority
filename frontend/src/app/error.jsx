'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { AlertCircle, RefreshCw } from 'lucide-react';

export default function AppErrorBoundary({ error, reset }) {
  useEffect(() => {
    if (error) {
      console.error('[AppErrorBoundary]', error.message);
    }
  }, [error]);

  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold text-slate-900">Something went wrong</h1>
        <p className="text-xs text-slate-600">
          An unexpected error occurred while rendering this view. You can retry or return home.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Button onClick={() => reset?.()} size="sm" className="text-xs">
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Try Again
          </Button>
          <Link href="/">
            <Button variant="outline" size="sm" className="text-xs">
              Go Home
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
