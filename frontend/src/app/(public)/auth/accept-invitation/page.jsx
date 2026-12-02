'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthCard } from '@/components/auth/AuthCard';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/LoadingState';
import { api } from '@/lib/apiClient';
import { useAuth } from '@/lib/auth';

function AcceptInvitationContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { loginUser } = useAuth();
  const token = searchParams.get('token') || '';

  const [checking, setChecking] = useState(true);
  const [inviteInfo, setInviteInfo] = useState(null);
  const [tokenError, setTokenError] = useState('');

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    password: '',
    confirmPassword: '',
  });
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    async function validateToken() {
      if (!token) {
        if (active) {
          setTokenError('Invitation token is missing. Please use the link provided by your administrator.');
          setChecking(false);
        }
        return;
      }

      try {
        const res = await api.get(`/auth/instructors/invitation/${encodeURIComponent(token)}`, {
          requiresAuth: false,
        });
        if (!active) return;
        if (res.error || !res.data?.email) {
          setTokenError(res.error?.message || 'Invitation is invalid, expired, or has already been accepted.');
        } else {
          setInviteInfo(res.data);
        }
      } catch (err) {
        if (active) {
          setTokenError(err.message || 'Unable to validate invitation token.');
        }
      } finally {
        if (active) setChecking(false);
      }
    }

    validateToken();
    return () => {
      active = false;
    };
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (formData.password !== formData.confirmPassword) {
      setSubmitError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post(
        '/auth/instructors/accept-invitation',
        {
          token,
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          password: formData.password,
        },
        { requiresAuth: false }
      );

      if (res.error || !res.data?.user) {
        throw new Error(res.error?.message || 'Failed to activate instructor account');
      }

      loginUser(res.data.user, res.data.accessToken);
      router.push('/onboarding/instructor');
    } catch (err) {
      setSubmitError(err.message || 'Could not accept invitation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard
      title="Accept Instructor Invitation"
      subtitle="Activate your Skillority educator account"
      footerText="Already have an account?"
      footerLinkText="Sign in"
      footerLinkHref="/auth/signin"
    >
      {checking ? (
        <LoadingState message="Validating invitation..." />
      ) : tokenError ? (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md space-y-2">
          <p className="font-semibold">Invalid or Expired Invitation</p>
          <p>{tokenError}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-3 bg-blue-50 border border-blue-200 text-blue-900 text-xs rounded-md">
            Invited email: <span className="font-semibold">{inviteInfo?.email}</span>
          </div>

          {submitError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-600 text-xs rounded-md">
              {submitError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="First Name"
              id="firstName"
              required
              placeholder="Dr. Elena"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            />
            <Input
              label="Last Name"
              id="lastName"
              required
              placeholder="Rostova"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            />
          </div>

          <Input
            label="Password"
            id="password"
            type="password"
            required
            placeholder="Min 8 chars, 1 uppercase, 1 number"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          />

          <Input
            label="Confirm Password"
            id="confirmPassword"
            type="password"
            required
            placeholder="Re-enter your password"
            value={formData.confirmPassword}
            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
          />

          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? 'Activating Account...' : 'Activate Instructor Account'}
          </Button>
        </form>
      )}
    </AuthCard>
  );
}

export default function AcceptInvitationPage() {
  return (
    <Suspense fallback={<LoadingState message="Loading invitation..." />}>
      <AcceptInvitationContent />
    </Suspense>
  );
}
