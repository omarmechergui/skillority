import Link from 'next/link';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
      <Card className="max-w-md w-full p-8 text-center space-y-4">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">404</p>
        <h1 className="text-2xl font-bold text-slate-900">Page not found</h1>
        <p className="text-xs text-slate-600">
          The page you requested does not exist or has been moved.
        </p>
        <Link href="/" className="inline-block pt-2">
          <Button size="sm" className="text-xs">Return to Skillority</Button>
        </Link>
      </Card>
    </div>
  );
}
