'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DashboardShell from '@/components/layout/DashboardShell';
import { instructorNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { messagingApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { Bell, CheckCheck, Check, Loader2, AlertCircle, ExternalLink } from 'lucide-react';

export default function InstructorNotificationsPage() {
  const { loading: authLoading } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await messagingApi.getNotifications();
      const list = Array.isArray(res.data) ? res.data : res.data?.notifications || [];
      setNotifications(list);
    } catch (err) {
      setError(err.message || 'Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) loadNotifications();
  }, [authLoading, loadNotifications]);

  const handleMarkRead = async (id) => {
    try {
      await messagingApi.markNotificationRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    } catch {
      // ignore
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await messagingApi.markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      // ignore
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const filtered = filter === 'UNREAD' ? notifications.filter((n) => !n.isRead) : notifications;

  return (
    <DashboardShell role="INSTRUCTOR" navItems={instructorNav}>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Bell className="w-6 h-6 text-primary" />
              Instructor Notifications
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {unreadCount} unread notification{unreadCount === 1 ? '' : 's'}
            </p>
          </div>
          {unreadCount > 0 && (
            <Button variant="outline" size="sm" onClick={handleMarkAllRead} className="text-xs">
              <CheckCheck className="w-4 h-4 mr-1.5" /> Mark All Read
            </Button>
          )}
        </div>

        <div className="flex gap-2">
          {['ALL', 'UNREAD'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                filter === tab
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white text-slate-600 border-border hover:bg-slate-50'
              }`}
            >
              {tab === 'ALL' ? `All (${notifications.length})` : `Unread (${unreadCount})`}
            </button>
          ))}
        </div>

        {error && (
          <Card className="p-4 border-rose-200 bg-rose-50 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </Card>
        )}

        {loading ? (
          <Card className="p-10 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </Card>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications"
            description="Course review updates and student activity alerts will appear here."
          />
        ) : (
          <div className="space-y-3">
            {filtered.map((n) => (
              <Card
                key={n.id}
                className={`p-4 flex items-start justify-between gap-4 ${
                  n.isRead ? 'bg-white' : 'bg-blue-50/40 border-blue-200'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">{n.title}</h3>
                    {!n.isRead && <Badge variant="primary" className="text-[10px]">New</Badge>}
                  </div>
                  <p className="text-xs text-slate-600">{n.message}</p>
                  <p className="text-[11px] text-slate-400">
                    {n.createdAt ? new Date(n.createdAt).toLocaleString() : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {n.linkUrl && (
                    <Link href={n.linkUrl}>
                      <Button variant="outline" size="sm" className="text-xs">
                        Open <ExternalLink className="w-3 h-3 ml-1" />
                      </Button>
                    </Link>
                  )}
                  {!n.isRead && (
                    <Button variant="ghost" size="sm" onClick={() => handleMarkRead(n.id)} className="text-xs">
                      <Check className="w-3.5 h-3.5 mr-1" /> Read
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
