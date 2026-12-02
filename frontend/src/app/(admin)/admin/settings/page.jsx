'use client';

import { useState, useEffect, useCallback } from 'react';
import DashboardShell from '@/components/layout/DashboardShell';
import { adminNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { profileApi } from '@/lib/api/profiles';
import { Settings, Save, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

export default function AdminSettingsPage() {
  const [form, setForm] = useState({
    language: 'en',
    timezone: 'UTC',
    emailNotifications: true,
    inAppNotifications: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await profileApi.getMySettings();
      if (res.data) {
        setForm({
          language: res.data.language || 'en',
          timezone: res.data.timezone || 'UTC',
          emailNotifications: res.data.emailNotifications ?? true,
          inAppNotifications: res.data.inAppNotifications ?? true,
        });
      }
    } catch (err) {
      setError(err.message || 'Failed to load settings.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const res = await profileApi.updateMySettings(form);
      if (res.error) throw new Error(res.error.message || 'Failed to save settings');
      setSuccess('Admin settings saved to database.');
    } catch (err) {
      setError(err.message || 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell role="ADMIN" navItems={adminNav}>
      <div className="max-w-3xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Settings className="w-6 h-6 text-primary" />
          Admin Account Settings
        </h1>

        {loading ? (
          <Card className="p-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </Card>
        ) : (
          <Card className="p-6 space-y-4">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Language</label>
                  <select
                    value={form.language}
                    onChange={(e) => setForm({ ...form, language: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg"
                  >
                    <option value="en">English</option>
                    <option value="fr">Français</option>
                    <option value="ar">العربية</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Timezone</label>
                  <select
                    value={form.timezone}
                    onChange={(e) => setForm({ ...form, timezone: e.target.value })}
                    className="w-full px-3 py-2 border border-border rounded-lg"
                  >
                    <option value="UTC">UTC</option>
                    <option value="Africa/Tunis">Africa/Tunis</option>
                    <option value="Europe/Paris">Europe/Paris</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={form.emailNotifications}
                  onChange={(e) => setForm({ ...form, emailNotifications: e.target.checked })}
                />
                <span>Receive governance & course review email alerts</span>
              </label>

              <label className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={form.inAppNotifications}
                  onChange={(e) => setForm({ ...form, inAppNotifications: e.target.checked })}
                />
                <span>Enable in-app administrative notifications</span>
              </label>

              <Button type="submit" disabled={saving} className="text-xs">
                <Save className="w-4 h-4 mr-1.5" />
                {saving ? 'Saving...' : 'Save Settings'}
              </Button>
            </form>
          </Card>
        )}
      </div>
    </DashboardShell>
  );
}
