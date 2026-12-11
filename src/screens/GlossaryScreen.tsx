import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  LESSONS,
  getAllGlossaryWords,
  getLessonLabel,
  toPersianDigits,
} from '../data/curriculum';

export const GlossaryScreen: React.FC = () => {
  const {
    glossaryFilter,
    setGlossaryFilter,
    savedWords,
    toggleSavedWord,
    completeMission,
    showToast,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [flashOpen, setFlashOpen] = useState(false);
  const [flashIdx, setFlashIdx] = useState(0);
  const [flashFlipped, setFlashFlipped] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);

  const allWords = useMemo(() => getAllGlossaryWords(), []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim();
    return allWords.filter((w) => {
      const isSaved = savedWords.includes(w.w);
      const matchesFilter =
        glossaryFilter === 'all' ||
        (glossaryFilter === 'hard' && w.hard) ||
        (glossaryFilter === 'saved' && isSaved) ||
        w.lessonId === glossaryFilter;
      const matchesSearch =
        !q ||
        w.w.includes(q) ||
        w.m.includes(q) ||
        w.lesson.includes(q) ||
        (w.syn && w.syn.includes(q)) ||
        (w.ant && w.ant.includes(q)) ||
        (w.family && w.family.includes(q));
      return matchesFilter && matchesSearch;
    });
  }, [allWords, glossaryFilter, savedWords, searchQuery]);

  const flashPool = useMemo(() => {
    if (savedWords.length > 0) {
      const savedList = allWords.filter((w) => savedWords.includes(w.w));
      if (savedList.length > 0) return savedList;
    }
    return allWords.filter((w) => w.hard);
  }, [allWords, savedWords]);

  const activeFlashCard = flashPool.length > 0 ? flashPool[flashIdx % flashPool.length] : null;

  const openFlashModal = () => {
    if (flashPool.length === 0) {
      showToast('هنوز واژه‌ای برای تمرین یافت نشد.');
      return;
    }
    setFlashIdx(0);
    setFlashFlipped(false);
    setReviewedCount(1);
    setFlashOpen(true);
  };

  const handleFlashStep = (delta: number) => {
    setFlashIdx((prev) => {
      const next = Math.max(0, (prev + delta) % flashPool.length);
      return next;
    });
    setFlashFlipped(false);
    setReviewedCount((prev) => {
      const nextCount = prev + 1;
      if (nextCount >= 5) {
        completeMission('m1');
      }
      return nextCount;
    });
  };

  return (
    <main className="max-w-5xl w-full mx-auto px-page-margin md:px-gutter-xl pt-gutter-xl flex flex-col gap-gutter-xl">
      {/* Title & Flashcard Launch */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-light-on-surface">واژه‌نامه هوشمند</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              همهٔ واژگان ۱۹ درس کتاب فارسی هشتم ({toPersianDigits(allWords.length)} واژه)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-label text-label-md text-light-primary bg-emerald-tint px-gutter-md py-gutter-xs rounded-full tabular-nums">
              {toPersianDigits(savedWords.length)} واژه ذخیره‌شده
            </span>
            <button
              type="button"
              onClick={openFlashModal}
              className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                style
              </span>
              <span>تمرین با فلش‌کارت</span>
            </button>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <span
            className="material-symbols-outlined absolute right-3.5 top-1/2 -translate-y-1/2 text-light-on-surface-variant"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جست‌وجوی واژه، معنی، درس یا مترادف..."
            aria-label="جست‌وجوی واژه"
            className="w-full pr-11 pl-gutter-lg py-gutter-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface placeholder:text-light-on-surface-variant font-body text-body-md focus:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus:border-light-primary"
          />
        </div>

        {/* Filter Chips & Lesson Selector */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-wrap gap-gutter-xs" role="group" aria-label="فیلتر واژگان">
            {[
              { id: 'all', label: 'همه واژگان' },
              { id: 'hard', label: 'واژگان دشوار' },
              { id: 'saved', label: 'ذخیره‌شده‌ها' },
            ].map((opt) => {
              const active = glossaryFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setGlossaryFilter(opt.id)}
                  className={`px-gutter-lg py-gutter-xs rounded-full font-label text-label-md transition-colors duration-state-change cursor-pointer ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-gutter-sm">
            <label htmlFor="lesson-vocab-select" className="font-label text-label-md text-light-on-surface-variant">
              فیلتر درس:
            </label>
            <select
              id="lesson-vocab-select"
              value={
                glossaryFilter === 'all' || glossaryFilter === 'hard' || glossaryFilter === 'saved'
                  ? ''
                  : glossaryFilter
              }
              onChange={(e) => setGlossaryFilter(e.target.value || 'all')}
              className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
            >
              <option value="">همهٔ درس‌ها</option>
              {LESSONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {getLessonLabel(l)}
                </option>
              ))}
            </select>
            <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
              {toPersianDigits(filtered.length)} نتیجه
            </span>
          </div>
        </div>
      </section>

      {/* Vocabulary List */}
      <section aria-label="فهرست واژگان" className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        {filtered.length === 0 ? (
          <div className="md:col-span-2 p-gutter-xl rounded-lg bg-light-surface-container-low text-center text-body-md text-light-on-surface-variant flex flex-col items-center gap-gutter-sm">
            <span>واژه‌ای با این مشخصات یافت نشد.</span>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setGlossaryFilter('all');
              }}
              className="px-gutter-lg py-gutter-xs rounded-md bg-light-primary text-light-on-primary font-label text-label-md cursor-pointer"
            >
              نمایش همه واژگان
            </button>
          </div>
        ) : (
          filtered.map((v, idx) => {
            const isSaved = savedWords.includes(v.w);
            return (
              <article
                key={`${v.lessonId}-${v.w}-${idx}`}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm"
              >
                <div className="flex flex-col gap-gutter-xs">
                  <header className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex flex-wrap items-center gap-gutter-xs">
                      <h2 className="font-headline text-headline-md text-light-primary">{v.w}</h2>
                      {v.hard && (
                        <span className="font-label text-label-sm text-light-secondary bg-antique-gold-soft px-2 py-0.5 rounded-full">
                          دشوار
                        </span>
                      )}
                      <span className="font-label text-label-sm text-light-on-surface-variant bg-light-surface-container-low px-2 py-0.5 rounded-full">
                        {v.lesson}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSavedWord(v.w)}
                      aria-label={`ذخیره واژه ${v.w}`}
                      aria-pressed={isSaved}
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        isSaved
                          ? 'bg-antique-gold-soft text-light-secondary'
                          : 'bg-light-surface-container-low text-light-on-surface-variant hover:text-light-primary'
                      }`}
                    >
                      <span
                        className="material-symbols-outlined text-title-md"
                        style={{ fontVariationSettings: `'FILL' ${isSaved ? 1 : 0}` }}
                        aria-hidden="true"
                      >
                        bookmark
                      </span>
                    </button>
                  </header>

                  <p className="font-body text-body-lg text-light-on-surface">{v.m}</p>

                  {(v.syn || v.ant || v.family) && (
                    <div className="flex flex-wrap gap-2 mt-1 text-label-sm text-light-on-surface-variant">
                      {v.syn && (
                        <span className="px-2 py-1 rounded-sm bg-light-surface-container-low">
                          <strong>مترادف:</strong> {v.syn}
                        </span>
                      )}
                      {v.ant && (
                        <span className="px-2 py-1 rounded-sm bg-light-surface-container-low">
                          <strong>متضاد:</strong> {v.ant}
                        </span>
                      )}
                      {v.family && (
                        <span className="px-2 py-1 rounded-sm bg-light-surface-container-low">
                          <strong>هم‌خانواده:</strong> {v.family}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {v.example && (
                  <p className="p-gutter-sm rounded-sm bg-emerald-tint text-body-md text-light-on-surface mt-1">
                    <strong>در جمله:</strong> {v.example}
                  </p>
                )}
              </article>
            );
          })
        )}
      </section>

      {/* Interactive Flashcard Modal */}
      {flashOpen && activeFlashCard && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-page-margin"
          role="dialog"
          aria-modal="true"
          aria-label="فلش‌کارت واژگان"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFlashOpen(false);
          }}
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl max-w-md w-full p-gutter-xl shadow-xl flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <span className="font-title text-title-md text-light-on-surface">
                فلش‌کارت واژگان
              </span>
              <button
                type="button"
                onClick={() => setFlashOpen(false)}
                aria-label="بستن فلش‌کارت"
                className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            <div className="flex items-center justify-between font-label text-label-md text-light-on-surface-variant tabular-nums">
              <span>
                کارت {toPersianDigits((flashIdx % flashPool.length) + 1)} از{' '}
                {toPersianDigits(flashPool.length)}
              </span>
              <span>مرورشده: {toPersianDigits(reviewedCount)}</span>
            </div>

            <button
              type="button"
              onClick={() => setFlashFlipped((f) => !f)}
              className={`min-h-48 w-full rounded-xl border-2 p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-sm transition-colors cursor-pointer ${
                flashFlipped
                  ? 'bg-emerald-tint border-light-primary'
                  : 'bg-light-surface-container-low border-antique-gold/60 hover:border-light-primary'
              }`}
            >
              {flashFlipped ? (
                <>
                  <span className="font-headline text-headline-md text-light-primary leading-relaxed">
                    {activeFlashCard.m}
                  </span>
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    {activeFlashCard.lesson}
                  </span>
                </>
              ) : (
                <>
                  <span className="font-display text-display-lg-mobile text-light-on-surface">
                    {activeFlashCard.w}
                  </span>
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    برای دیدن معنی روی کارت کلیک کنید
                  </span>
                </>
              )}
            </button>

            <div className="flex items-center justify-between gap-gutter-md">
              <button
                type="button"
                onClick={() => handleFlashStep(-1)}
                className="flex-1 py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-low font-label text-label-lg text-light-on-surface hover:border-light-primary cursor-pointer"
              >
                قبلی
              </button>
              <button
                type="button"
                onClick={() => handleFlashStep(1)}
                className="flex-1 py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
              >
                بعدی
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
