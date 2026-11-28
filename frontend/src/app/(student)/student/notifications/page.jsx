'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DashboardShell from '@/components/layout/DashboardShell';
import { studentNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { messagingApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import {
  Bell,
  Coins,
  BookOpen,
  MessageSquare,
  Briefcase,
  Users,
  Check,
  Loader2,
  AlertCircle,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';

function normalizeNotificationLink(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.startsWith('/')) return null;
  if (rawUrl === '/student/courses' || rawUrl === '/student/courses/') return '/student/learn';
  return rawUrl;
}

function mapNotificationType(rawType) {
  const upper = String(rawType || 'SYSTEM').toUpperCase();
  if (upper === 'WALLET') return { category: 'COINS', badge: 'Coins', iconKey: 'reward' };
  if (upper === 'COURSE') return { category: 'COURSES', badge: 'Course', iconKey: 'course' };
  if (upper === 'COMMUNITY') return { category: 'COMMUNITY', badge: 'Community', iconKey: 'community' };
  if (upper === 'RECRUITMENT' || upper === 'INTERVIEW_INVITATION') {
    return { category: 'CAREERS', badge: 'Career', iconKey: 'career' };
  }
  if (upper === 'MESSAGE' || upper === 'CHAT') return { category: 'CHAT', badge: 'Chat', iconKey: 'message' };
  return { category: 'SYSTEM', badge: 'System', iconKey: 'system' };
}

export default function StudentNotificationsPage() {
  const { user, loading: authLoading } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [markingAll, setMarkingAll] = useState(false);
  const [markingId, setMarkingId] = useState(null);

  const loadNotifications = useCallback(async () => {
    if (authLoading) return;
    if (!user?.id) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await messagingApi.getNotifications();
      if (res.error) {
        setError(res.error.message || 'Failed to load notifications');
        return;
      }
      const raw = Array.isArray(res.data) ? res.data : [];
      setNotifications(
        raw.map((n) => {
          const meta = mapNotificationType(n.type);
          return {
            id: n.id,
            title: n.title,
            message: n.message,
            read: Boolean(n.isRead),
            type: meta.iconKey,
            category: meta.category,
            badge: meta.badge,
            linkUrl: normalizeNotificationLink(n.linkUrl),
            time: n.createdAt ? new Date(n.createdAt).toLocaleString() : '',
          };
        })
      );
    } catch (err) {
      setError(err?.message || 'Unexpected error while loading notifications');
    } finally {
      setLoading(false);
    }
  }, [authLoading, user]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAllAsRead = async () => {
    if (unreadCount === 0) return;
    setMarkingAll(true);
    setError(null);
    try {
      const res = await messagingApi.markAllNotificationsRead();
      if (res.error) {
        setError(res.error.message || 'Failed to mark notifications as read');
        return;
      }
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      setError(err?.message || 'Failed to mark notifications as read');
    } finally {
      setMarkingAll(false);
    }
  };

  const markSingleAsRead = async (id) => {
    setMarkingId(id);
    setError(null);
    try {
      const res = await messagingApi.markNotificationRead(id);
      if (res.error) {
        setError(res.error.message || 'Failed to mark notification as read');
        return;
      }
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    } catch (err) {
      setError(err?.message || 'Failed to mark notification as read');
    } finally {
      setMarkingId(null);
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    if (filter === 'UNREAD') return !n.read;
    if (filter === 'COINS') return n.category === 'COINS';
    if (filter === 'COURSES') return n.category === 'COURSES';
    if (filter === 'CAREERS') return n.category === 'CAREERS';
    if (filter === 'COMMUNITY') return n.category === 'COMMUNITY';
    return true;
  });

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'reward':
        return <Coins className="w-5 h-5 text-amber-600 fill-amber-500" />;
      case 'course':
        return <BookOpen className="w-5 h-5 text-blue-600" />;
      case 'message':
        return <MessageSquare className="w-5 h-5 text-purple-600" />;
      case 'career':
        return <Briefcase className="w-5 h-5 text-emerald-600" />;
      case 'community':
        return <Users className="w-5 h-5 text-sky-600" />;
      default:
        return <Bell className="w-5 h-5 text-slate-600" />;
    }
  };

  return (
    <DashboardShell role="STUDENT" navItems={studentNav}>
      <div className="space-y-8 max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-xl border border-border shadow-sm">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">Activity Center</span>
              {unreadCount > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">
                  {unreadCount} unread
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Notifications &amp; Alerts
            </h1>
            <p className="text-sm text-slate-500 max-w-xl">
              Stay up to date with course releases, coin bonuses, direct chat messages, and recruiter updates.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {unreadCount > 0 && (
              <Button
                variant="outline"
                disabled={markingAll}
                onClick={markAllAsRead}
                className="text-xs font-semibold flex items-center gap-1.5"
              >
                {markingAll ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                Mark all as read
              </Button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
          <div className="inline-flex flex-wrap rounded-lg border border-border p-1 bg-slate-50 text-xs">
            {[
              { id: 'ALL', label: `All Alerts (${notifications.length})` },
              { id: 'UNREAD', label: `Unread (${unreadCount})` },
              { id: 'COINS', label: 'Coins & Rewards' },
              { id: 'COURSES', label: 'Courses' },
              { id: 'CAREERS', label: 'Careers' },
              { id: 'COMMUNITY', label: 'Community' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                  filter === tab.id ? 'bg-white shadow-sm text-slate-900' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <Card className="p-4 border-rose-200 bg-rose-50 text-rose-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
            <Button variant="outline" size="sm" onClick={loadNotifications} className="text-xs border-rose-300 bg-white">
              <RefreshCw className="w-3.5 h-3.5 mr-1" /> Retry
            </Button>
          </Card>
        )}

        {/* Notification List */}
        <div className="space-y-3">
          {loading ? (
            <Card className="p-10 flex flex-col items-center justify-center gap-2 text-slate-500 text-xs">
              <Loader2 className="w-6 h-6 animate-spin text-primary" />
              <span>Loading notifications...</span>
            </Card>
          ) : !error && filteredNotifications.length === 0 ? (
            <Card className="p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center">
                <Bell className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800">No notifications found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                You have caught up with all current notifications in this category.
              </p>
            </Card>
          ) : (
            filteredNotifications.map((notif) => (
              <Card
                key={notif.id}
                className={`p-4 sm:p-5 flex items-start justify-between gap-4 transition-all hover:shadow-sm ${
                  !notif.read ? 'bg-blue-50/30 border-blue-200' : 'bg-white'
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex-shrink-0">
                    {getNotificationIcon(notif.type)}
                  </div>

                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-slate-900 text-sm">{notif.title}</h4>
                      <Badge variant="outline" className="text-[10px] py-0 px-2">
                        {notif.badge}
                      </Badge>
                      {!notif.read && (
                        <span className="w-2 h-2 rounded-full bg-primary inline-block" />
                      )}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{notif.message}</p>
                    <div className="flex items-center gap-3 pt-1">
                      <span className="text-[11px] text-slate-400">{notif.time}</span>
                      {notif.linkUrl && notif.linkUrl.startsWith('/') && (
                        <Link
                          href={notif.linkUrl}
                          className="text-[11px] font-semibold text-primary hover:underline inline-flex items-center gap-1"
                        >
                          Open <ArrowRight className="w-3 h-3" />
                        </Link>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 flex-shrink-0">
                  {!notif.read && (
                    <button
                      type="button"
                      disabled={markingId === notif.id}
                      onClick={() => markSingleAsRead(notif.id)}
                      title="Mark as read"
                      className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      {markingId === notif.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Check className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
