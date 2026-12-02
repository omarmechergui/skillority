'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import DashboardShell from '@/components/layout/DashboardShell';
import { companyNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { careerApi } from '@/lib/api';
import { ArrowLeft, Save, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function CompanyEditOpportunityPage() {
  const params = useParams();
  const router = useRouter();
  const oppId = params?.id || '';

  const [form, setForm] = useState({
    title: '',
    description: '',
    location: '',
    workplaceType: 'REMOTE',
    type: 'INTERNSHIP',
    skills: '',
    stipend: '',
    status: 'PUBLISHED',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadOpportunity = useCallback(async () => {
    if (!oppId) return;
    setLoading(true);
    setError('');
    try {
      const res = await careerApi.getOpportunity(oppId);
      if (res.error || !res.data) throw new Error(res.error?.message || 'Opportunity not found');
      const o = res.data;
      setForm({
        title: o.title || '',
        description: o.description || '',
        location: o.location || '',
        workplaceType: o.workplaceType || 'REMOTE',
        type: o.type || 'INTERNSHIP',
        skills: Array.isArray(o.skills) ? o.skills.join(', ') : '',
        stipend: o.stipend || '',
        status: o.status || 'PUBLISHED',
      });
    } catch (err) {
      setError(err.message || 'Failed to load opportunity.');
    } finally {
      setLoading(false);
    }
  }, [oppId]);

  useEffect(() => {
    loadOpportunity();
  }, [loadOpportunity]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        workplaceType: form.workplaceType,
        type: form.type,
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
        stipend: form.stipend.trim() || undefined,
        status: form.status,
      };
      const res = await careerApi.updateOpportunity(oppId, payload);
      if (res.error) throw new Error(res.error.message || 'Failed to update opportunity');
      setSuccess('Opportunity updated successfully.');
      setTimeout(() => router.push(`/company/opportunities/${oppId}`), 900);
    } catch (err) {
      setError(err.message || 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell role="COMPANY" navItems={companyNav}>
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          href={`/company/opportunities/${oppId}`}
          className="text-xs font-semibold text-slate-500 hover:text-slate-900 flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Opportunity Details
        </Link>

        <h1 className="text-2xl font-bold text-slate-900">Edit Opportunity</h1>

        {loading ? (
          <Card className="p-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </Card>
        ) : (
          <Card className="p-6">
            {error && (
              <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Opportunity Title"
                id="title"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={5}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Location"
                  id="location"
                  required
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                />
                <Input
                  label="Stipend / Compensation"
                  id="stipend"
                  value={form.stipend}
                  onChange={(e) => setForm({ ...form, stipend: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Type</label>
                  <select
                    value={form.type}
                    onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-border rounded-lg"
                  >
                    <option value="INTERNSHIP">Internship</option>
                    <option value="FULL_TIME">Full-Time</option>
                    <option value="PART_TIME">Part-Time</option>
                    <option value="CONTRACT">Contract</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Work Mode</label>
                  <select
                    value={form.workplaceType}
                    onChange={(e) => setForm({ ...form, workplaceType: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-border rounded-lg"
                  >
                    <option value="REMOTE">Remote</option>
                    <option value="HYBRID">Hybrid</option>
                    <option value="ONSITE">On-site</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-border rounded-lg"
                  >
                    <option value="PUBLISHED">Published</option>
                    <option value="DRAFT">Draft</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>
              </div>
              <Input
                label="Required Skills (comma-separated)"
                id="skills"
                value={form.skills}
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
              />
              <Button type="submit" disabled={saving} className="text-xs">
                <Save className="w-4 h-4 mr-1.5" />
                {saving ? 'Saving...' : 'Save & Update Listing'}
              </Button>
            </form>
          </Card>
        )}
      </div>
    </DashboardShell>
  );
}
