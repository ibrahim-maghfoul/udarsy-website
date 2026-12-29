"use client";

import { useState, useEffect, useMemo } from "react";
import { Search, ChevronRight, ChevronLeft, LogIn } from "lucide-react";
import Link from "next/link";
import { getSubjects, getGuidances, prefetchLessons, subjectSlug, curriculumPath, type CurriculumChain } from "@/services/data";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useTranslations, useLocale } from "next-intl";
import { StepCardsSelector } from "./StepCardsSelector";
import "./subject-cards.css";


// ---------- Main page ----------
export default function CoursesBrowser() {
    const { user } = useAuth();
    const t = useTranslations('Subjects');
    const nt = useTranslations('Navbar');
    const locale = useLocale();
    const isAr = locale === 'ar';
    const [subjects, setSubjects] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [anonymousPathParams, setAnonymousPathParams] = useState<any>(null);
    const [guidanceName, setGuidanceName] = useState('');
    // Resolved curriculum chain (school/level/guidance) used to build hierarchical URLs
    // for the subject cards. Lazily filled after fetchSubjects resolves; until then,
    // cards fall back to /courses/subject/<_id>.
    const [chain, setChain] = useState<Partial<CurriculumChain> | null>(null);
    const router = useRouter();

    useEffect(() => {
        if (!user) {
            const params = new URLSearchParams(window.location.search);
            const guidanceId = params.get('guidanceId');
            const guidanceTitle = params.get('guidanceTitle');

            if (guidanceId) {
                setAnonymousPathParams({ guidanceId, guidanceTitle });
                if (guidanceTitle) setGuidanceName(guidanceTitle);
                fetchSubjects(guidanceId);
            } else {
                setLoading(false);
            }
            return;
        }

        if (user.selectedPath?.guidanceId) {
            setAnonymousPathParams(null);
            fetchSubjects(user.selectedPath.guidanceId, user.selectedPath.levelId);
        } else {
            const params = new URLSearchParams(window.location.search);
            const guidanceId = params.get('guidanceId');
            const guidanceTitle = params.get('guidanceTitle');

            if (guidanceId) {
                setAnonymousPathParams({ guidanceId, guidanceTitle });
                if (guidanceTitle) setGuidanceName(guidanceTitle);
                fetchSubjects(guidanceId);
                return;
            }
            router.push('/onboarding');
        }
    }, [user, router]);

    const fetchSubjects = async (guidanceId: string, levelId?: string) => {
        setLoading(true);
        try {
            const [subjectsRes, guidances] = await Promise.all([
                getSubjects(guidanceId),
                levelId ? getGuidances(levelId) : Promise.resolve(null),
            ]);
            setSubjects(subjectsRes);
            if (guidances) {
                const g = guidances.find((g: any) => (g.id || g._id) === guidanceId);
                if (g) setGuidanceName(g.title);
                // Build the chain used for hierarchical subject card URLs. We have the
                // titles from user.level; the slug fn matches the backend's generateSlug.
                if (user?.level && guidances.length > 0) {
                    const implicit = guidances.length === 1;
                    setChain({
                        school:   { _id: user.selectedPath?.schoolId   ?? '', title: user.level.school,   slug: subjectSlug(user.level.school) },
                        level:    { _id: user.selectedPath?.levelId    ?? '', title: user.level.level,    slug: subjectSlug(user.level.level) },
                        guidance: { _id: user.selectedPath?.guidanceId ?? '', title: user.level.guidance, slug: subjectSlug(user.level.guidance), implicit },
                    });
                }
            }
        } catch {
            setSubjects([]);
        } finally {
            setLoading(false);
        }
    };

    // Memoize filtered subjects to avoid re-filtering on every render
    const filteredSubjects = useMemo(() =>
        subjects.filter(s => s.title.toLowerCase().includes(searchQuery.toLowerCase())),
        [subjects, searchQuery]
    );

    // If not logged in and no path is selected yet, show cascading step cards
    if (!user && !loading && !anonymousPathParams) {
        return <StepCardsSelector onComplete={(url) => {
            router.push(url);
        }} />;
    }

    return (
        <div className="min-h-screen bg-white animate-slide-up">
            {/* Mobile sticky header */}
            <div className="md:hidden sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-black/[0.06] flex items-center justify-between gap-3 px-4 py-3">
                <span className="font-semibold text-[#1d1d1f] text-[15px] truncate">
                    {guidanceName || t('title')}
                </span>
            </div>

            {/* Desktop header */}
            <header className="hidden md:block bg-white border-b border-black/[0.07] pt-32 pb-8 px-6">
                <div className="max-w-7xl mx-auto" dir={isAr ? 'rtl' : 'ltr'}>
                    <div className="flex items-end justify-between gap-6">
                        <div className="space-y-1">
                            {guidanceName && (
                                <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#6e6e73]">
                                    {guidanceName}
                                </p>
                            )}
                            <h1 className="text-[32px] font-semibold tracking-[-0.025em] text-[#1d1d1f]">
                                {nt('welcome')}, {user?.displayName?.split(' ')[0] || t('student')}
                            </h1>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="relative w-72 shrink-0">
                                <Search
                                    size={15}
                                    className={`absolute top-1/2 -translate-y-1/2 text-[#86868b] pointer-events-none ${isAr ? 'right-3.5' : 'left-3.5'}`}
                                />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder={t('search_placeholder')}
                                    className={`w-full py-2.5 text-sm bg-[#f5f5f7] border border-transparent rounded-full text-[#1d1d1f] placeholder:text-[#86868b] focus:outline-none focus:bg-white focus:border-green/40 transition-colors ${isAr ? 'pr-10 pl-4' : 'pl-10 pr-4'}`}
                                />
                            </div>
                            {!user && (
                                <Link
                                    href="/login"
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border-[1.5px] border-green/60 text-[#1d1d1f] text-sm font-semibold hover:border-green hover:text-green transition-colors shrink-0"
                                >
                                    <LogIn size={14} />
                                    {nt('signin')}
                                </Link>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Mobile search */}
            <div className="md:hidden px-4 pt-3 space-y-2" dir={isAr ? 'rtl' : 'ltr'}>
                <div className="relative">
                    <Search size={15} className={`absolute top-1/2 -translate-y-1/2 text-[#86868b] pointer-events-none ${isAr ? 'right-3.5' : 'left-3.5'}`} />
                    <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={t('search_placeholder')}
                        className={`w-full py-2.5 text-sm bg-[#f5f5f7] rounded-full text-[#1d1d1f] placeholder:text-[#86868b] focus:outline-none ${isAr ? 'pr-10 pl-4' : 'pl-10 pr-4'}`}
                    />
                </div>
            </div>

            {/* Content */}
            <main className="max-w-7xl mx-auto pt-8 px-5 md:px-6" style={{ paddingBottom: '8rem' }}>
                {!loading && filteredSubjects.length > 0 && (
                    <div className="flex items-center justify-between mb-6">
                        <p className="text-[13px] font-medium text-[#6e6e73]">
                            {filteredSubjects.length} {filteredSubjects.length === 1 ? "subject" : "subjects"}
                        </p>
                    </div>
                )}
                {loading ? (
                    <div className="grid grid-cols-1 min-[550px]:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-7">
                        {Array(6).fill(0).map((_, i) => (
                            <div
                                key={i}
                                className="subject-card-skeleton"
                                style={{ animationDelay: `${i * 70}ms` }}
                            />
                        ))}
                    </div>
                ) : filteredSubjects.length > 0 ? (
                    <div className="grid grid-cols-1 min-[550px]:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-7">
                        {filteredSubjects.map((subject: any, index: number) => {
                            // Match by lessonId set (slug or _id) OR subjectId â€” whichever is current
                            const lessonIdSet: Set<string> = new Set(subject.lessonIds || []);
                            const currentSubjectId: string = subject._id || subject.id || '';
                            const subjectLessons = (user?.progress?.lessons?.filter((l: any) =>
                                (lessonIdSet.size > 0 && lessonIdSet.has(l.lessonId)) ||
                                (currentSubjectId && l.subjectId === currentSubjectId)
                            ) ?? []);
                            const totalCompleted = subjectLessons.reduce(
                                (sum: number, l: any) => sum + (l.completedResources?.length ?? 0), 0
                            );
                            // Use real total from subject aggregate (all lessons, not just visited ones)
                            const totalResources = subject.totalResources ?? subjectLessons.reduce(
                                (sum: number, l: any) => sum + (l.totalResourcesCount ?? 0), 0
                            );
                            const progressPct = totalResources > 0
                                ? Math.min(100, Math.round((totalCompleted / totalResources) * 100))
                                : 0;
                            const isComplete = totalResources > 0 && progressPct === 100;

                            const radius = 17;
                            const circumference = 2 * Math.PI * radius;
                            const strokeOffset = circumference - (progressPct / 100) * circumference;

                            return (
                                <Link
                                    href={chain?.school && chain?.level && chain?.guidance
                                        ? curriculumPath({ ...chain, subject: { _id: subject._id, title: subject.title, slug: subject.slug ?? subjectSlug(subject.title) } })
                                        : `/courses/subject/${subject._id ?? subject.id}`}
                                    key={subject.id}
                                    className={`subject-card subject-card--clean ${isComplete ? 'subject-card-done' : ''}`}
                                    style={{ animationDelay: `${index * 40}ms` }}
                                    onMouseEnter={() => prefetchLessons(subject.id)}
                                >
                                    <span className="subject-card-bg-num" aria-hidden="true">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                    <div className="subject-card-title-wrap">
                                        <h3 className="subject-card-title">{subject.title}</h3>
                                    </div>

                                    <div className="subject-card-arrow">
                                        {isAr ? <ChevronLeft size={15} /> : <ChevronRight size={15} />}
                                    </div>

                                    {user && (
                                        <div className="subject-card-ring">
                                            <svg className="w-full h-full -rotate-90" viewBox="0 0 40 40">
                                                <circle cx="20" cy="20" r={radius} fill="none" stroke="rgba(46,158,79,0.16)" strokeWidth="2.5" />
                                                <circle
                                                    cx="20" cy="20" r={radius} fill="none"
                                                    stroke="#2e9e4f"
                                                    strokeWidth="2.5" strokeLinecap="round"
                                                    strokeDasharray={circumference}
                                                    strokeDashoffset={strokeOffset}
                                                    style={{ transition: 'stroke-dashoffset 0.6s ease' }}
                                                />
                                            </svg>
                                            <span className="absolute inset-0 flex items-center justify-center text-[9px] font-black text-[#17622f]">
                                                {isComplete ? 'âœ“' : `${progressPct}%`}
                                            </span>
                                        </div>
                                    )}
                                </Link>
                            );
                        })}
                    </div>
                ) : (
                    <div className="text-center py-24 space-y-4">
                        <div className="w-20 h-20 bg-green/10 text-green rounded-full flex items-center justify-center mx-auto mb-6">
                            <Search size={40} />
                        </div>
                        <h2 className="text-2xl font-bold text-dark">{t('no_subjects')}</h2>
                    </div>
                )}
                <div style={{ height: '4rem' }} />
            </main>
        </div>
    );
}
