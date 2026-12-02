'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import DashboardShell from '@/components/layout/DashboardShell';
import { companyNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { careerApi } from '@/lib/api';
import { Users, Search, Bookmark, BookmarkCheck, Award, Loader2, AlertCircle } from 'lucide-react';

export default function CompanyTalentDiscoveryPage() {
  const [candidates, setCandidates] = useState([]);
  const [savedIds, setSavedIds] = useState([]);
  const [search, setSearch] = useState('');
  const [skill, setSkill] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTalent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [talentRes, savedRes] = await Promise.all([
        careerApi.searchTalent({ search: search.trim(), skill: skill.trim() }),
        careerApi.getSavedCandidates(),
      ]);
      setCandidates(Array.isArray(talentRes.data) ? talentRes.data : []);
      const savedList = Array.isArray(savedRes.data) ? savedRes.data : [];
      setSavedIds(savedList.map((s) => s.studentId));
    } catch (err) {
      setError(err.message || 'Failed to load talent directory.');
    } finally {
      setLoading(false);
    }
  }, [search, skill]);

  useEffect(() => {
    loadTalent();
  }, [loadTalent]);

  const toggleSave = async (studentId) => {
    const isSaved = savedIds.includes(studentId);
    try {
      if (isSaved) {
        await careerApi.unsaveCandidate(studentId);
        setSavedIds((prev) => prev.filter((id) => id !== studentId));
      } else {
        await careerApi.saveCandidate(studentId);
        setSavedIds((prev) => [...prev, studentId]);
      }
    } catch {
      // ignore
    }
  };

  return (
    <DashboardShell role="COMPANY" navItems={companyNav}>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-6 h-6 text-primary" />
              Talent Discovery
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Discover verified Skillority learners by skills, university, and major.
            </p>
          </div>
          <Link href="/company/talent/saved">
            <Button variant="outline" size="sm" className="text-xs">
              <Bookmark className="w-4 h-4 mr-1.5" /> Saved Candidates ({savedIds.length})
            </Button>
          </Link>
        </div>

        <Card className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, major, university, or bio..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-border rounded-lg"
            />
          </div>
          <input
            type="text"
            value={skill}
            onChange={(e) => setSkill(e.target.value)}
            placeholder="Filter by exact skill (e.g. React)..."
            className="w-full px-3 py-2 text-xs border border-border rounded-lg"
          />
        </Card>

        {error && (
          <Card className="p-4 border-rose-200 bg-rose-50 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </Card>
        )}

        {loading ? (
          <Card className="p-12 flex justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
          </Card>
        ) : candidates.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No matching candidates"
            description="Try adjusting your search query or skill filter."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {candidates.map((c) => {
              const p = c.profile || {};
              const name = `${p.firstName || ''} ${p.lastName || ''}`.trim() || 'Student';
              const isSaved = savedIds.includes(c.id);
              return (
                <Card key={c.id} className="p-5 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="text-sm font-bold text-slate-900">{name}</h2>
                        <p className="text-xs text-slate-500">
                          {p.major || 'Learner'}{p.university ? ` · ${p.university}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSave(c.id)}
                        aria-label={isSaved ? 'Remove from saved' : 'Save candidate'}
                        className="p-1.5 rounded-lg border border-border hover:bg-slate-50 text-primary"
                      >
                        {isSaved ? <BookmarkCheck className="w-4 h-4 fill-primary" /> : <Bookmark className="w-4 h-4" />}
                      </button>
                    </div>
                    {p.bio && <p className="text-xs text-slate-600 line-clamp-2">{p.bio}</p>}
                    <div className="flex flex-wrap gap-1">
                      {(p.skills || []).slice(0, 4).map((s) => (
                        <Badge key={s} variant="outline" className="text-[10px]">{s}</Badge>
                      ))}
                    </div>
                  </div>
                  <div className="pt-3 border-t border-border flex items-center justify-between text-xs">
                    <span className="text-slate-500 flex items-center gap-1">
                      <Award className="w-3.5 h-3.5 text-amber-500" /> {c._count?.certificates ?? 0} Cert(s)
                    </span>
                    <Link href={`/company/talent/${c.id}`}>
                      <Button variant="outline" size="sm" className="text-xs">View Profile</Button>
                    </Link>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
