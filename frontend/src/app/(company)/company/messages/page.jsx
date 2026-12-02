'use client';

import { useState, useEffect, useCallback } from 'react';
import DashboardShell from '@/components/layout/DashboardShell';
import { companyNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { messagingApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { MessageSquare, Send, Loader2, AlertCircle, Search } from 'lucide-react';

export default function CompanyMessagesPage() {
  const { user, loading: authLoading } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [search, setSearch] = useState('');
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const loadConversations = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await messagingApi.getConversations();
      const list = Array.isArray(res.data) ? res.data : [];
      setConversations(list);
      if (list.length > 0 && !activeConvId) {
        setActiveConvId(list[0].conversationId);
      }
    } catch (err) {
      setError(err.message || 'Failed to load conversations.');
    } finally {
      setLoading(false);
    }
  }, [activeConvId]);

  const loadMessages = useCallback(async (convId) => {
    if (!convId) return;
    try {
      const res = await messagingApi.getMessages(convId);
      setMessages(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setError(err.message || 'Failed to load messages.');
    }
  }, []);

  useEffect(() => {
    if (!authLoading) loadConversations();
  }, [authLoading, loadConversations]);

  useEffect(() => {
    if (activeConvId) loadMessages(activeConvId);
  }, [activeConvId, loadMessages]);

  const activeConv = conversations.find((c) => c.conversationId === activeConvId);
  const otherUser = activeConv?.otherParticipant;

  const handleSend = async (e) => {
    e.preventDefault();
    if (!reply.trim() || !activeConv || !otherUser?.id) return;
    setSending(true);
    setError('');
    try {
      await messagingApi.sendMessage(activeConv.conversationId, otherUser.id, reply.trim());
      setReply('');
      await loadMessages(activeConv.conversationId);
      await loadConversations();
    } catch (err) {
      setError(err.message || 'Failed to send message.');
    } finally {
      setSending(false);
    }
  };

  const filteredConversations = conversations.filter((c) => {
    if (!search.trim()) return true;
    const p = c.otherParticipant?.profile;
    const name = `${p?.firstName || ''} ${p?.lastName || ''}`.toLowerCase();
    return name.includes(search.toLowerCase()) || (c.content || '').toLowerCase().includes(search.toLowerCase());
  });

  return (
    <DashboardShell role="COMPANY" navItems={companyNav}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-primary" />
            Candidate Messages
          </h1>
          <p className="text-sm text-slate-500 mt-1">Direct 1-to-1 communication with applicants and candidates.</p>
        </div>

        {error && (
          <Card className="p-3 border-rose-200 bg-rose-50 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </Card>
        )}

        {loading ? (
          <Card className="p-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </Card>
        ) : conversations.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="No conversations yet"
            description="Messages with candidates and applicants will appear here."
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="p-4 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search candidates..."
                  className="w-full pl-9 pr-3 py-2 text-xs border border-border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>
              <div className="space-y-1.5 max-h-[480px] overflow-y-auto">
                {filteredConversations.map((conv) => {
                  const p = conv.otherParticipant?.profile;
                  const name = p ? `${p.firstName || ''} ${p.lastName || ''}`.trim() : 'Candidate';
                  const isActive = conv.conversationId === activeConvId;
                  return (
                    <button
                      key={conv.conversationId}
                      type="button"
                      onClick={() => setActiveConvId(conv.conversationId)}
                      className={`w-full text-left p-3 rounded-lg border transition-colors ${
                        isActive
                          ? 'bg-blue-50 border-blue-200'
                          : 'bg-white border-transparent hover:bg-slate-50'
                      }`}
                    >
                      <p className="text-xs font-bold text-slate-900 truncate">{name || 'Candidate'}</p>
                      <p className="text-[11px] text-slate-500 truncate mt-0.5">{conv.content}</p>
                    </button>
                  );
                })}
              </div>
            </Card>

            <Card className="lg:col-span-2 p-5 flex flex-col justify-between min-h-[520px]">
              <div className="border-b border-border pb-3 mb-4">
                <h2 className="text-sm font-bold text-slate-900">
                  {otherUser?.profile
                    ? `${otherUser.profile.firstName || ''} ${otherUser.profile.lastName || ''}`.trim()
                    : 'Conversation'}
                </h2>
                <p className="text-[11px] text-slate-500">{otherUser?.role || 'STUDENT'}</p>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto max-h-[380px] pr-1">
                {messages.map((m) => {
                  const isMine = m.senderId === user?.id;
                  return (
                    <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[75%] px-3.5 py-2.5 rounded-xl text-xs ${
                          isMine ? 'bg-primary text-white' : 'bg-slate-100 text-slate-800'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{m.content}</p>
                        <p className={`text-[10px] mt-1 ${isMine ? 'text-blue-100' : 'text-slate-400'}`}>
                          {m.createdAt ? new Date(m.createdAt).toLocaleTimeString() : ''}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleSend} className="pt-4 mt-4 border-t border-border flex gap-2">
                <input
                  type="text"
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Write a message to candidate..."
                  className="flex-1 px-3 py-2 text-xs border border-border rounded-lg focus:ring-2 focus:ring-primary focus:outline-none"
                />
                <Button type="submit" size="sm" disabled={sending || !reply.trim()} className="text-xs">
                  {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4 mr-1" />}
                  Send
                </Button>
              </form>
            </Card>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
