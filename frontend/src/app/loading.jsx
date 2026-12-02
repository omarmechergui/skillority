import { LoadingState } from '@/components/ui/LoadingState';

export default function AppLoading() {
  return (
    <div className="min-h-screen bg-canvas flex items-center justify-center">
      <LoadingState message="Loading Skillority..." />
    </div>
  );
}
