'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import DashboardShell from '@/components/layout/DashboardShell';
import { studentNav } from '@/components/layout/navigationConfig';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { coursesApi, learningApi } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import {
  Search,
  Clock,
  Users,
  CheckCircle,
  ArrowRight,
  PlayCircle,
  Loader2,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

const CATEGORIES = [
  'All Tracks',
  'Web Development',
  'Mobile Development',
  'Data Science & AI',
  'Cloud & DevOps',
  'Cybersecurity',
  'Software Architecture',
  'UI/UX Design',
];

const PAGE_LIMIT = 12;

export default function LearnHubPage() {
  const { user, loading: authLoading } = useAuth();
  const [courses, setCourses] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [enrolledMap, setEnrolledMap] = useState({});
  const [selectedCategory, setSelectedCategory] = useState('All Tracks');
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [meta, setMeta] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setPage(1);
      setSearchQuery(searchInput.trim());
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    if (authLoading || !user?.id) {
      if (!authLoading && !user) {
        setEnrolledMap({});
        setEnrolledCourses([]);
      }
      return;
    }
    let mounted = true;
    learningApi.getMyEnrollments().then((res) => {
      if (!mounted || res.error || !Array.isArray(res.data)) return;
      const map = {};
      const enrList = [];
      for (const e of res.data) {
        map[e.courseId] = e;
        if (e.course) {
          enrList.push({
            id: e.course.id || e.courseId,
            title: e.course.title,
            category: e.course.category || 'Web Development',
            totalChapters: e.course.chapters?.length || e.course._count?.chapters || 0,
            progressPercentage: Math.round(Number(e.progressPercent) || 0),
          });
        }
      }
      setEnrolledMap(map);
      setEnrolledCourses(enrList);
    });
    return () => {
      mounted = false;
    };
  }, [authLoading, user]);

  const mapCourseItem = useCallback(
    (c) => {
      const prof = c.instructor?.profile;
      const instrName = prof
        ? `${prof.firstName || ''} ${prof.lastName || ''}`.trim()
        : '';
      return {
        id: c.id,
        title: c.title,
        description: c.description || 'Comprehensive curriculum with practical exercises.',
        category: c.category || 'Web Development',
        level: c.level || 'Intermediate',
        duration: `${Math.max(4, (c._count?.chapters || 5) * 2)} Hours`,
        enrolledCount: c._count?.enrollments || 0,
        totalChapters: c.chapters?.length || c._count?.chapters || 0,
        thumbnail:
          c.thumbnail ||
          'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop&q=80',
        instructor: {
          name: instrName || 'Lead Architect',
          title: 'Verified Instructor',
          avatar:
            prof?.avatar ||
            'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
        },
      };
    },
    []
  );

  const fetchCoursesPage = useCallback(
    async (targetPage, append = false) => {
      if (append) setLoadingMore(true);
      else setLoading(true);
      setError(null);
      try {
        const params = { status: 'PUBLISHED', page: targetPage, limit: PAGE_LIMIT };
        if (selectedCategory !== 'All Tracks') params.category = selectedCategory;
        if (searchQuery) params.search = searchQuery;

        const res = await coursesApi.getCourses(params);
        if (res.error) {
          setError(res.error.message || 'Failed to load published courses');
          if (!append) setCourses([]);
          return;
        }

        const rawCourses = Array.isArray(res.data)
          ? res.data
          : Array.isArray(res.data?.courses)
          ? res.data.courses
          : [];
        const responseMeta = res.raw?.meta;
        const mapped = rawCourses.map((c) => mapCourseItem(c));

        setMeta({
          total: responseMeta?.total ?? mapped.length,
          page: responseMeta?.page ?? targetPage,
          totalPages: responseMeta?.totalPages ?? 1,
        });

        if (append) {
          setCourses((prev) => {
            const existingIds = new Set(prev.map((item) => item.id));
            const uniqueNew = mapped.filter((item) => !existingIds.has(item.id));
            return [...prev, ...uniqueNew];
          });
        } else {
          setCourses(mapped);
        }
      } catch (err) {
        setError(err?.message || 'Unexpected error while loading catalog');
        if (!append) setCourses([]);
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [selectedCategory, searchQuery, mapCourseItem]
  );

  const displayCourses = courses.map((course) => {
    const enr = enrolledMap[course.id];
    return {
      ...course,
      isEnrolled: Boolean(enr),
      progressPercentage: Math.round(Number(enr?.progressPercent) || 0),
    };
  });

  useEffect(() => {
    setPage(1);
    fetchCoursesPage(1, false);
  }, [selectedCategory, searchQuery, fetchCoursesPage]);

  const handleLoadMore = () => {
    if (loadingMore || page >= meta.totalPages) return;
    const nextPage = page + 1;
    setPage(nextPage);
    fetchCoursesPage(nextPage, true);
  };

  const handleCategorySelect = (cat) => {
    setSelectedCategory(cat);
    setPage(1);
  };

  const hasMore = page < meta.totalPages;

  return (
    <DashboardShell role="STUDENT" navItems={studentNav}>
      <div className="space-y-8 max-w-7xl mx-auto">
        {/* Hub Header */}
        <div className="bg-white p-6 sm:p-8 rounded-xl border border-border shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <Badge variant="primary" className="text-xs">Learning Catalog</Badge>
              <span className="text-xs text-slate-500">Verified Technical Curricula</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Explore Industry Learning Tracks
            </h1>
            <p className="text-sm text-slate-500 leading-relaxed">
              Step-by-step masteries designed by verified tech leads. Learn foundation chapters for free, unlock advanced deep dives with coins, and earn industry credentials.
            </p>
          </div>

          <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-border">
            <div className="text-center px-2">
              <div className="text-xl font-bold text-slate-900">{meta.total}</div>
              <div className="text-xs text-slate-500">Courses</div>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div className="text-center px-2">
              <div className="text-xl font-bold text-emerald-600">Free</div>
              <div className="text-xs text-slate-500">Chapters 0–5</div>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div className="text-center px-2">
              <div className="text-xl font-bold text-primary">{CATEGORIES.length - 1}</div>
              <div className="text-xs text-slate-500">Tracks</div>
            </div>
          </div>
        </div>

        {/* Continue Learning Strip */}
        {enrolledCourses.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Continue Learning</h2>
              <span className="text-xs text-slate-500">{enrolledCourses.length} enrolled</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {enrolledCourses.slice(0, 4).map((course) => (
                <Card key={`enrolled-${course.id}`} className="p-4 flex items-center justify-between gap-4 border-l-4 border-l-primary">
                  <div className="space-y-1 min-w-0">
                    <span className="text-[11px] font-semibold text-primary uppercase tracking-wide">
                      {course.category}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900 line-clamp-1">
                      {course.title}
                    </h3>
                    <div className="flex items-center gap-3 text-xs text-slate-500">
                      <span>{course.progressPercentage}% completed</span>
                      <span>·</span>
                      <span>{course.totalChapters} chapters</span>
                    </div>
                  </div>
                  <Link href={`/student/courses/${course.id}`} className="shrink-0">
                    <Button variant="primary" size="sm" className="whitespace-nowrap">
                      <PlayCircle className="w-4 h-4 mr-1.5" /> Continue
                    </Button>
                  </Link>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Filter Bar & Search */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 sm:pb-0 scrollbar-none">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategorySelect(cat)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === cat
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-white border border-border text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative min-w-[260px]">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search courses..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs bg-white border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
            />
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            Showing <strong>{courses.length}</strong> of <strong>{meta.total}</strong> published courses
          </span>
          {meta.totalPages > 1 && (
            <span>
              Page {page} of {meta.totalPages}
            </span>
          )}
        </div>

        {error && (
          <Card className="p-4 border-rose-200 bg-rose-50 text-rose-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs font-semibold">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
            <Button variant="outline" size="sm" onClick={() => fetchCoursesPage(1, false)} className="text-xs border-rose-300 bg-white">
              <RefreshCw className="w-3.5 h-3.5 mr-1" /> Retry
            </Button>
          </Card>
        )}

        {/* Courses Grid */}
        {loading ? (
          <Card className="p-12 flex flex-col items-center justify-center gap-3 text-slate-500 text-xs">
            <Loader2 className="w-6 h-6 animate-spin text-primary" />
            <span>Loading published courses...</span>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {!error && displayCourses.length === 0 ? (
              <div className="col-span-full">
                <Card className="p-12 text-center text-slate-500 text-xs">
                  No courses found matching your criteria.
                </Card>
              </div>
            ) : (
              displayCourses.map((course) => (
                <Card
                  key={course.id}
                  className="overflow-hidden flex flex-col justify-between hover:shadow-lg transition-all duration-200 border-border group"
                >
                  <div>
                    <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                      <Image
                        src={course.thumbnail}
                        alt={course.title}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        unoptimized
                      />
                      <div className="absolute top-3 left-3 flex gap-2">
                        <Badge variant="primary" className="bg-slate-900/80 backdrop-blur-sm text-white border-0 text-[11px]">
                          {course.category}
                        </Badge>
                      </div>
                      {course.isEnrolled && (
                        <div className="absolute top-3 right-3">
                          <span className="px-2 py-1 rounded bg-emerald-600 text-white text-[10px] font-bold shadow-sm flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" /> Enrolled
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-5 space-y-3">
                      <div className="flex items-center gap-3 text-xs text-slate-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" /> {course.duration}
                        </span>
                        <span>·</span>
                        <span className="font-medium text-slate-700">{course.level}</span>
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-slate-400" /> {course.enrolledCount.toLocaleString()}
                        </span>
                      </div>

                      <h3 className="font-bold text-slate-900 text-base group-hover:text-primary transition-colors line-clamp-1">
                        {course.title}
                      </h3>

                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {course.description}
                      </p>

                      <div className="pt-2 flex items-center gap-2.5">
                        <div className="relative w-7 h-7 rounded-full overflow-hidden border border-slate-200">
                          <Image
                            src={course.instructor.avatar}
                            alt={course.instructor.name}
                            fill
                            sizes="28px"
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                        <div className="text-xs">
                          <div className="font-medium text-slate-800 leading-none">{course.instructor.name}</div>
                          <div className="text-[11px] text-slate-400 truncate max-w-[170px]">{course.instructor.title}</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 pt-0">
                    <div className="pt-3 border-t border-border flex items-center justify-between">
                      <div className="text-xs">
                        <span className="font-semibold text-slate-900">{course.totalChapters} Chapters</span>
                        <span className="text-slate-400 ml-1.5">(0–5 Free)</span>
                      </div>

                      <Link href={`/student/courses/${course.id}`}>
                        <Button variant={course.isEnrolled ? 'outline' : 'primary'} size="sm" className="text-xs">
                          {course.isEnrolled ? 'Continue' : 'View Course'}
                          <ArrowRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {/* Load More Pagination */}
        {!loading && hasMore && (
          <div className="flex flex-col items-center gap-2 pt-2">
            <Button
              variant="outline"
              disabled={loadingMore}
              onClick={handleLoadMore}
              className="text-xs font-semibold px-6"
            >
              {loadingMore ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Loading More...
                </>
              ) : (
                `Load More Courses (${courses.length} / ${meta.total})`
              )}
            </Button>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
