'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { assessmentApi } from '@/lib/api';
import { Award, ShieldCheck, XCircle, Printer, Loader2, ArrowLeft } from 'lucide-react';

export default function PublicCertificateVerifyPage() {
  const params = useParams();
  const credentialId = params?.credentialId || '';

  const [cert, setCert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const verify = useCallback(async () => {
    if (!credentialId) return;
    setLoading(true);
    setError('');
    try {
      const res = await assessmentApi.verifyCertificate(credentialId);
      if (res.error || !res.data) {
        throw new Error(res.error?.message || 'Certificate credential not found');
      }
      setCert(res.data);
    } catch (err) {
      setError(err.message || 'Invalid or unknown certificate credential.');
    } finally {
      setLoading(false);
    }
  }, [credentialId]);

  useEffect(() => {
    verify();
  }, [verify]);

  const recipientName = cert?.recipient?.profile
    ? `${cert.recipient.profile.firstName || ''} ${cert.recipient.profile.lastName || ''}`.trim()
    : 'Verified Learner';
  const instructorName = cert?.course?.instructor?.profile
    ? `${cert.course.instructor.profile.firstName || ''} ${cert.course.instructor.profile.lastName || ''}`.trim()
    : 'Skillority Faculty';

  return (
    <div className="min-h-screen bg-canvas py-12 px-4">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between print:hidden">
          <Link href="/" className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1.5">
            <ArrowLeft className="w-4 h-4" /> Skillority Home
          </Link>
          {cert && (
            <Button variant="outline" size="sm" onClick={() => window.print()} className="text-xs">
              <Printer className="w-4 h-4 mr-1.5" /> Print / Save PDF
            </Button>
          )}
        </div>

        {loading ? (
          <Card className="p-12 flex justify-center">
            <Loader2 className="w-7 h-7 animate-spin text-primary" />
          </Card>
        ) : error ? (
          <Card className="p-8 text-center space-y-3 border-rose-200">
            <XCircle className="w-12 h-12 text-rose-600 mx-auto" />
            <h1 className="text-xl font-bold text-slate-900">Invalid Certificate Credential</h1>
            <p className="text-xs text-slate-600">{error}</p>
            <p className="text-[11px] font-mono text-slate-400">ID: {credentialId}</p>
          </Card>
        ) : cert && (
          <Card className="p-8 space-y-6 border-2 border-primary/20 bg-white">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-2 text-emerald-700">
                <ShieldCheck className="w-6 h-6" />
                <span className="text-xs font-bold uppercase tracking-wider">Verified Skillority Credential</span>
              </div>
              <Badge variant="success">{cert.type?.replace('_', ' ')}</Badge>
            </div>

            <div className="text-center space-y-2 py-4">
              <Award className="w-14 h-14 text-amber-500 mx-auto" />
              <p className="text-xs uppercase tracking-widest text-slate-500">Awarded To</p>
              <h1 className="text-3xl font-extrabold text-slate-900">{recipientName}</h1>
              <p className="text-sm text-slate-600 pt-2">For successfully completing</p>
              <h2 className="text-xl font-bold text-primary">{cert.course?.title}</h2>
              <p className="text-xs text-slate-500">
                {cert.course?.category} · {cert.course?.level} · Instructor: {instructorName}
              </p>
            </div>

            <div className="pt-4 border-t border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
              <span>Issued: {cert.issuedAt ? new Date(cert.issuedAt).toLocaleDateString() : 'N/A'}</span>
              <span className="font-mono text-slate-800 font-semibold">Credential ID: {cert.credentialId}</span>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
