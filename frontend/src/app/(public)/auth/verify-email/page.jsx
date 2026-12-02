'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthCard } from '@/components/auth/AuthCard';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { api } from '@/lib/apiClient';
import { useAuth } from '@/lib/auth';
import { LoadingState } from '@/components/ui/LoadingState';

function VerifyEmailContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, refreshUser } = useAuth();

  const initialEmail = searchParams.get('email') || user?.email || '';
  const roleParam = (searchParams.get('role') || user?.role || 'STUDENT').toUpperCase();

  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleDigitChange = (index, value) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    const updated = [...code];
    updated[index] = clean;
    setCode(updated);

    if (clean && index < 5) {
      const nextInput = document.getElementById(`digit-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  const handleDigitKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      const prevInput = document.getElementById(`digit-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  const handleDigitPaste = (e) => {
    const pasted = (e.clipboardData?.getData('text') || '').replace(/\D/g, '').slice(0, 6);
    if (pasted.length === 6) {
      e.preventDefault();
      setCode(pasted.split(''));
      const lastInput = document.getElementById('digit-5');
      if (lastInput) lastInput.focus();
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');

    const targetEmail = (email || user?.email || '').trim().toLowerCase();
    const fullCode = code.join('');
    if (!targetEmail) {
      setError('Please enter your email address.');
      return;
    }
    if (fullCode.length !== 6) {
      setError('Please enter the 6-digit verification code.');
      return;
    }

    setLoading(true);
    try {
      const res = await api.post(
        '/auth/verify-email',
        { email: targetEmail, code: fullCode },
        { requiresAuth: false }
      );
      if (res.error) {
        throw new Error(res.error.message || 'Verification failed');
      }

      if (user) {
        await refreshUser().catch(() => null);
      }

      setVerified(true);
      const nextRoute =
        roleParam === 'COMPANY' ? '/onboarding/company' : '/onboarding/student';
      setTimeout(() => router.push(nextRoute), 1000);
    } catch (err) {
      setError(err.message || 'Invalid or expired verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    const targetEmail = (email || user?.email || '').trim().toLowerCase();
    if (!targetEmail) {
      setError('Enter your email address first to resend the code.');
      return;
    }
    setResending(true);
    setError('');
    setInfoMessage('');
    try {
      const res = await api.post(
        '/auth/resend-verification',
        { email: targetEmail },
        { requiresAuth: false }
      );
      if (res.error) {
        throw new Error(res.error.message || 'Could not resend verification code');
      }
      setCooldown(60);
      setInfoMessage('A new 6-digit verification code has been dispatched.');
    } catch (err) {
      setError(err.message || 'Failed to resend verification code.');
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthCard
      title="Verify your email"
      subtitle="Enter the 6-digit verification code sent to your email address"
      footerText="Already verified?"
      footerLinkText="Sign in"
      footerLinkHref="/auth/signin"
    >
      {verified ? (
        <div className="p-4 bg-success-light border border-success-border text-success text-xs rounded-md text-center">
          <p className="font-semibold mb-1">Email verified successfully!</p>
          <p>Redirecting to onboarding...</p>
        </div>
      ) : (
        <form onSubmit={handleVerify} className="space-y-5">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-xs rounded-md">
              {error}
            </div>
          )}
          {infoMessage && (
            <div className="p-3 bg-blue-50 border border-blue-200 text-blue-700 text-xs rounded-md">
              {infoMessage}
            </div>
          )}

          {!initialEmail && (
            <Input
              label="Email Address"
              id="verify-email"
              type="email"
              required
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          )}

          <div className="flex justify-center gap-2" onPaste={handleDigitPaste}>
            {code.map((digit, idx) => (
              <input
                key={idx}
                id={`digit-${idx}`}
                type="text"
                inputMode="numeric"
                maxLength={1}
                aria-label={`Verification digit ${idx + 1}`}
                value={digit}
                onChange={(e) => handleDigitChange(idx, e.target.value)}
                onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                className="w-11 h-12 text-center text-lg font-bold bg-surface border border-border rounded-md focus:ring-2 focus:ring-primary focus:outline-none"
              />
            ))}
          </div>

          <Button type="submit" disabled={loading || code.some((d) => !d)} className="w-full">
            {loading ? 'Verifying...' : 'Verify Email'}
          </Button>

          <div className="text-center">
            <button
              type="button"
              onClick={handleResend}
              disabled={resending || cooldown > 0}
              className="text-xs font-medium text-primary hover:underline disabled:opacity-50"
            >
              {resending
                ? 'Sending code...'
                : cooldown > 0
                  ? `Resend code in ${cooldown}s`
                  : "Didn't receive the code? Resend"}
            </button>
          </div>
        </form>
      )}
    </AuthCard>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<LoadingState message="Loading verification..." />}>
      <VerifyEmailContent />
    </Suspense>
  );
}
