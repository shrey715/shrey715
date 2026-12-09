'use client';
import { Fragment } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import SectionHeader from '@/components/ui/SectionHeader';
import Section, { Container } from '@/components/ui/Section';
import SheetHeader from '@/components/sections/SheetHeader';
import TransitionLink from '@/components/ui/TransitionLink';
import Dimension from '@/components/plot/Dimension';
import Annot from '@/components/plot/Annot';
import { plotIn } from '@/lib/motion';
import type { Course, CourseWork, Coursework, Semester } from '@/types';

// Hatching for the semester that's still being drawn.
const HATCH = {
  backgroundImage: 'repeating-linear-gradient(135deg, rgba(14,14,14,0.06) 0 1px, transparent 1px 7px)',
};

const pad = (n: number) => String(n).padStart(2, '0');

/** Consecutive semesters grouped into academic years (Monsoon starts a year). */
function academicYears(semesters: Semester[]) {
  const years: { n: number; span: number; inProgress: boolean }[] = [];
  semesters.forEach((s, i) => {
    const n = Math.floor(i / 2) + 1;
    const last = years[years.length - 1];
    if (last && last.n === n) {
      last.span++;
      last.inProgress ||= !!s.inProgress;
    } else years.push({ n, span: 1, inProgress: !!s.inProgress });
  });
  return years;
}

function WorkLink({ w }: { w: CourseWork }) {
  const cls =
    'inline-flex items-center gap-0.5 font-mono-label text-[9px] text-accent underline decoration-accent/0 underline-offset-2 hover:decoration-accent transition-colors';
  if (w.slug) {
    return (
      <TransitionLink href={`/projects/${w.slug}`} data-cursor="Open" className={cls}>
        {w.label}
      </TransitionLink>
    );
  }
  return (
    <a href={w.href} target="_blank" rel="noopener noreferrer" data-cursor="Repo" className={cls}>
      {w.label}
      <ArrowUpRight size={10} aria-hidden="true" />
    </a>
  );
}

function CourseEntry({ course, showSemester }: { course: Course & { semesterShort?: string }; showSemester?: boolean }) {
  const shipped = !!course.work?.length;
  return (
    <li className="group relative">
      <div className="flex items-center gap-1.5 font-mono-label text-[9px] text-ink/45 tabular-nums">
        <span
          aria-hidden="true"
          className={`w-1.5 h-1.5 shrink-0 ${shipped ? 'bg-accent' : 'border border-ink/30'}`}
        />
        <span className="group-hover:text-accent transition-colors">{course.code}</span>
        {showSemester && course.semesterShort && <span className="ml-auto text-ink/40">{course.semesterShort}</span>}
      </div>
      <p className="mt-1 text-[13px] font-semibold leading-snug text-pretty transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-0.5">
        {course.name}
      </p>
      {shipped && (
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
          <span aria-hidden="true" className="text-accent text-[10px] leading-none">
            →
          </span>
          {course.work!.map((w) => (
            <WorkLink key={w.label} w={w} />
          ))}
        </div>
      )}
    </li>
  );
}

/**
 * The transcript drawn as a schedule: tracks down the side, semesters across
 * the top, each course pinned where it was taken. Courses that produced code
 * carry a filled marker and link straight to the work. Grades and credits are
 * left off on purpose.
 */
export default function CourseworkSection({ data }: { data: Coursework }) {
  const { semesters, tracks, courses, program } = data;
  const years = academicYears(semesters);
  const current = semesters.find((s) => s.inProgress);
  const shipped = courses.filter((c) => c.work?.length);
  const works = new Set(shipped.flatMap((c) => c.work!.map((w) => w.slug ?? w.href)));
  const semShort = new Map(semesters.map((s) => [s.id, s.short]));
  const semIndex = new Map(semesters.map((s, i) => [s.id, i]));

  const cell = (track: string, sem: string) => courses.filter((c) => c.track === track && c.semester === sem);
  const byTrack = (track: string) =>
    courses
      .filter((c) => c.track === track)
      .sort((a, b) => (semIndex.get(a.semester) ?? 0) - (semIndex.get(b.semester) ?? 0))
      .map((c) => ({ ...c, semesterShort: semShort.get(c.semester) }));

  return (
    <Section id="coursework" sheet="COURSEWORK" specimen="helix">
      <Container>
        <SectionHeader index="04" kicker="TRANSCRIPT" title="COURSEWORK" className="mb-12" />

        <SheetHeader
          className="mb-14 sm:mb-16"
          fields={[
            { k: 'PROGRAM', v: program.degree, sub: program.field.toUpperCase() },
            { k: 'SELECTED', v: `${courses.length} courses`, sub: `${pad(tracks.length)} TRACKS · ${pad(semesters.length)} SEMESTERS` },
            {
              k: 'SHIPPED',
              v: `${works.size} pieces of work`,
              sub: `FROM ${pad(shipped.length)} COURSES`,
            },
            current
              ? { k: 'IN PROGRESS', v: current.label, sub: `${pad(courses.filter((c) => c.semester === current.id).length)} SELECTED` }
              : { k: 'SCHOOL', v: program.school },
          ]}
        />

        {/* Desktop: the schedule matrix */}
        <div className="hidden lg:block">
          {/* Academic-year dimension lines over the semester columns */}
          <div className="grid grid-cols-[11rem_repeat(7,minmax(0,1fr))]">
            <span />
            {years.map((y, i) => (
              <div key={y.n} style={{ gridColumn: `span ${y.span}` }} className="px-3 pb-3">
                <Dimension
                  label={`YEAR ${y.n}${y.inProgress ? ' · IN PROGRESS' : ''}`}
                  delay={i * 0.08}
                />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-[11rem_repeat(7,minmax(0,1fr))] border-y-2 border-ink">
            {/* Header row */}
            <div className="py-3 pr-3 font-mono-label text-[9px] text-ink/45">TRACK / TERM</div>
            {semesters.map((s) => (
              <div
                key={s.id}
                className="py-3 px-3 border-l-2 border-ink/15 font-mono-label text-[10px] tabular-nums flex items-center justify-between gap-2"
                style={s.inProgress ? HATCH : undefined}
              >
                <span className={s.inProgress ? 'text-accent' : 'text-ink'}>{s.short}</span>
                {s.inProgress && <span className="px-1 py-px bg-accent text-paper text-[8px]">NOW</span>}
              </div>
            ))}

            {/* One row per track */}
            {tracks.map((t, ti) => {
              const count = courses.filter((c) => c.track === t.id).length;
              return (
                <Fragment key={t.id}>
                  <motion.div {...plotIn(ti * 0.06)} className="border-t-2 border-ink py-5 pr-3">
                    <span className="font-mono-label text-[10px] text-accent tabular-nums">T/{pad(ti + 1)}</span>
                    <h3 className="font-display text-2xl leading-[0.95] mt-1.5 break-words">{t.title}</h3>
                    <span className="block mt-2 font-mono-label text-[9px] text-ink/45 tabular-nums">[{pad(count)}]</span>
                  </motion.div>
                  {semesters.map((s) => {
                    const items = cell(t.id, s.id);
                    return (
                      <div
                        key={s.id}
                        className="border-t-2 border-ink border-l-2 border-l-ink/15 px-3 py-5"
                        style={s.inProgress ? HATCH : undefined}
                      >
                        {items.length > 0 ? (
                          <ul className="space-y-4">
                            {items.map((c) => (
                              <CourseEntry key={c.code} course={c} />
                            ))}
                          </ul>
                        ) : (
                          <span aria-hidden="true" className="block h-px w-4 bg-ink/15 mt-2" />
                        )}
                      </div>
                    );
                  })}
                </Fragment>
              );
            })}
          </div>
        </div>

        {/* Below lg: one list per track, in term order */}
        <div className="lg:hidden space-y-12">
          {tracks.map((t, ti) => (
            <motion.div key={t.id} {...plotIn(ti * 0.06)}>
              <div className="flex items-baseline gap-3 border-b-2 border-ink pb-2 mb-5">
                <span className="font-mono-label text-[10px] text-accent tabular-nums">T/{pad(ti + 1)}</span>
                <h3 className="font-display text-3xl leading-none">{t.title}</h3>
                <span className="ml-auto font-mono-label text-[9px] text-ink/45 tabular-nums">[{pad(byTrack(t.id).length)}]</span>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
                {byTrack(t.id).map((c) => (
                  <CourseEntry key={c.code} course={c} showSemester />
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        {/* Legend */}
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 font-mono-label text-[9px] text-ink/50">
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true" className="w-1.5 h-1.5 bg-accent" /> SHIPPED WORK
          </span>
          <span className="flex items-center gap-1.5">
            <span aria-hidden="true" className="w-1.5 h-1.5 border border-ink/30" /> COURSE
          </span>
          {current && (
            <span className="flex items-center gap-1.5">
              <span aria-hidden="true" className="w-3 h-3 border border-ink/20" style={HATCH} /> IN PROGRESS
            </span>
          )}
          <Annot point="left" leader={28} className="ml-auto">
            the ones with a link left something behind.
          </Annot>
        </div>
      </Container>
    </Section>
  );
}
