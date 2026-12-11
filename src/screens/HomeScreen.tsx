import React, { useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  DAILY_GEMS,
  IMAGES,
  LESSONS,
  MISSIONS,
  getLessonLabel,
  toPersianDigits,
} from '../data/curriculum';
import { SmartImage } from '../components/SmartImage';

export const HomeScreen: React.FC = () => {
  const {
    studentName,
    streakDays,
    overallProgressPercent,
    completedLessonsCount,
    totalLessonsCount,
    averageQuizScore,
    quizHistory,
    savedWords,
    levelInfo,
    activeLessonId,
    getLessonProgress,
    missionsDone,
    navigate,
  } = useApp();

  const initialGemIdx = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const doy = Math.floor((now.getTime() - start.getTime()) / 86400000);
    return doy % DAILY_GEMS.length;
  }, []);

  const [gemIndex, setGemIndex] = useState(initialGemIdx);
  const currentGem = DAILY_GEMS[gemIndex];

  const continueLesson =
    LESSONS.find((l) => l.id === activeLessonId) ||
    LESSONS.find((l) => !getLessonProgress(l.id).read) ||
    LESSONS[0];
  const continueProgress = getLessonProgress(continueLesson.id);
  const continuePct = (continueProgress.read ? 60 : 0) + (continueProgress.quizDone ? 40 : 0);

  const missionsPct = Math.round((missionsDone.length / MISSIONS.length) * 100);

  const handleMissionClick = (id: 'm1' | 'm2' | 'm3') => {
    if (id === 'm1') {
      navigate('glossary', { glossaryFilter: 'hard' });
    } else if (id === 'm2') {
      navigate('lesson', { lessonViewMode: 'directory' });
    } else {
      navigate('quiz', { startQuiz: { mode: 'daily' } });
    }
  };

  return (
    <main className="max-w-5xl w-full mx-auto px-page-margin md:px-gutter-xl pt-gutter-xl flex flex-col gap-section">
      {/* 1. Personal Greeting & Overall Learning Progress */}
      <section
        aria-label="خوشامدگویی و پیشرفت کلی"
        className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg"
      >
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-center gap-gutter-sm">
            <span className="font-label text-label-md text-light-primary bg-emerald-tint px-gutter-md py-gutter-xs rounded-full">
              پایه هشتم • سطح {toPersianDigits(levelInfo.level)}: {levelInfo.title}
            </span>
          </div>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance mt-gutter-xs">
            سلام، {studentName} عزیز
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            زبان فارسی را زندگی کن، نه فقط حفظ.{' '}
            {streakDays > 1
              ? `امروز ${toPersianDigits(streakDays)} روز است که پیوسته می‌آموزی.`
              : 'امروز روز اول استمرار مطالعهٔ توست. شروع کن!'}
          </p>
        </div>

        {/* Overall Progress Card */}
        <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-lg md:w-72 shrink-0 flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className="font-label text-label-lg text-light-on-surface">پیشرفت کتاب هشتم</span>
            <span className="font-label text-label-lg text-light-primary tabular-nums">
              {toPersianDigits(overallProgressPercent)}٪
            </span>
          </div>
          <div
            className="w-full h-2.5 rounded-full bg-light-surface-container-highest overflow-hidden"
            role="progressbar"
            aria-valuenow={overallProgressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="درصد پیشرفت کل"
          >
            <div
              className="h-full bg-light-primary rounded-full transition-all duration-300"
              style={{ width: `${overallProgressPercent}%` }}
            />
          </div>
          <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
            {toPersianDigits(completedLessonsCount)} از {toPersianDigits(totalLessonsCount)} درس مطالعه شده
          </span>
        </div>
      </section>

      {/* 2. Continue Last Lesson (Hero Action Card) */}
      <section aria-label="ادامه آخرین درس">
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg md:p-gutter-xl shadow-sm grid grid-cols-1 md:grid-cols-12 gap-gutter-lg items-center">
          <div className="md:col-span-5 overflow-hidden rounded-lg border border-light-outline-variant">
            <SmartImage
              src={IMAGES.literaryBanner}
              alt="طرح جلد کلاسیک کتاب و قلم شیرین‌سخن"
              className="w-full h-44 md:h-48 object-cover"
              fallbackIcon="menu_book"
              fallbackLabel={getLessonLabel(continueLesson)}
            />
          </div>
          <div className="md:col-span-7 flex flex-col justify-between gap-gutter-lg h-full">
            <header className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm">
                <span className="font-label text-label-md text-light-primary">
                  ادامه آخرین درس •{' '}
                  {continueLesson.chapter > 0
                    ? `فصل ${toPersianDigits(continueLesson.chapter)}`
                    : continueLesson.kind || 'آغاز کتاب'}
                </span>
                <span className="font-label text-label-md text-light-secondary bg-antique-gold-soft px-gutter-md py-gutter-xs rounded-full tabular-nums">
                  {toPersianDigits(continuePct)}٪ تکمیل
                </span>
              </div>
              <h2 className="font-headline text-headline-md text-light-on-surface mt-gutter-xs">
                {getLessonLabel(continueLesson)}
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {continueLesson.type} • {continueLesson.author} — {continueLesson.device.name} و{' '}
                {continueLesson.grammar.name}
              </p>
            </header>
            <footer className="flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-xs text-light-on-surface-variant">
                <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                  schedule
                </span>
                <span className="font-label text-label-md tabular-nums">
                  {continueProgress.read
                    ? 'آزمون درس در انتظار توست'
                    : 'حدود ۸ دقیقه مطالعه'}
                </span>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => navigate('lesson', { lessonViewMode: 'directory' })}
                  className="px-gutter-lg py-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-lg hover:border-light-primary transition-colors cursor-pointer"
                >
                  فهرست درس‌ها
                </button>
                <button
                  type="button"
                  onClick={() =>
                    navigate('lesson', {
                      lessonId: continueLesson.id,
                      lessonViewMode: 'detail',
                      lessonTab: 'text',
                    })
                  }
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-md bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-light-primary cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    play_arrow
                  </span>
                  <span>ادامه درس</span>
                </button>
              </div>
            </footer>
          </div>
        </article>
      </section>

      {/* 3. Daily Mission & Daily Quiz */}
      <section
        aria-label="مأموریت و آزمون روزانه"
        className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch"
      >
        {/* Daily Mission Card */}
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-lg h-full">
          <div className="flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-headline-md text-light-secondary"
                  aria-hidden="true"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  flag
                </span>
                <h2 className="font-title text-title-lg text-light-on-surface">مأموریت روزانه</h2>
              </div>
              <span className="font-label text-label-md text-light-secondary bg-antique-gold-soft px-gutter-md py-gutter-xs rounded-full tabular-nums">
                +۵۰ XP
              </span>
            </header>

            <ul className="flex flex-col gap-gutter-sm">
              {MISSIONS.map((m) => {
                const isDone = missionsDone.includes(m.id);
                return (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => handleMissionClick(m.id)}
                      className="w-full flex items-center justify-between gap-gutter-sm p-gutter-sm rounded-md bg-light-surface-container-low hover:bg-emerald-tint/60 transition-colors cursor-pointer text-right"
                    >
                      <div className="flex items-center gap-gutter-sm">
                        <span
                          className={`material-symbols-outlined text-title-md ${
                            isDone ? 'text-light-primary' : 'text-light-on-surface-variant'
                          }`}
                          style={isDone ? { fontVariationSettings: "'FILL' 1" } : undefined}
                          aria-hidden="true"
                        >
                          {isDone ? 'check_circle' : 'radio_button_unchecked'}
                        </span>
                        <span
                          className={`font-body text-body-md text-light-on-surface ${
                            isDone ? 'line-through opacity-75' : ''
                          }`}
                        >
                          {m.text}
                        </span>
                      </div>
                      <span
                        className={`font-label text-label-md px-gutter-sm py-0.5 rounded-full tabular-nums ${
                          isDone
                            ? 'bg-emerald-tint text-light-primary'
                            : 'bg-antique-gold-soft text-light-secondary'
                        }`}
                      >
                        +{toPersianDigits(m.xp)} XP
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs border-t border-light-outline-variant">
            <span className="font-label text-label-md text-light-on-surface-variant">
              پیشرفت مأموریت‌های امروز
            </span>
            <span className="font-label text-label-md text-light-primary tabular-nums">
              {toPersianDigits(missionsPct)}٪
            </span>
          </div>
        </article>

        {/* Daily Quiz Card */}
        <article className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-lg h-full">
          <div className="flex flex-col gap-gutter-sm">
            <header className="flex items-center justify-between gap-gutter-sm">
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
                  bolt
                </span>
                <h2 className="font-title text-title-lg text-light-on-surface">آزمون روزانه</h2>
              </div>
              <span className="font-label text-label-md text-light-primary bg-emerald-tint px-gutter-md py-gutter-xs rounded-full tabular-nums">
                ۵ پرسش • ۳ دقیقه
              </span>
            </header>
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              آمادگی سریع امتحانی با پرسش‌های ترکیبی از معنی واژگان، املا، آرایه‌ها و دستور زبان پایه هشتم.
            </p>
          </div>
          <footer className="flex flex-wrap items-center justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={() => navigate('quiz', { startQuiz: { mode: 'exam' } })}
              className="px-gutter-lg py-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:border-light-primary transition-colors cursor-pointer"
            >
              نمونه سؤال ۱۴۰۲
            </button>
            <button
              type="button"
              onClick={() => navigate('quiz', { startQuiz: { mode: 'daily' } })}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-md bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container cursor-pointer"
            >
              <span>شروع آزمون روزانه</span>
            </button>
          </footer>
        </article>
      </section>

      {/* 4. Quick Access to Core Learning Sections */}
      <section aria-label="دسترسی سریع به بخش‌های آموزشی" className="flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-headline-md text-light-on-surface">بخش‌های یادگیری</h2>
          <span className="font-label text-label-md text-light-on-surface-variant">
            کتاب فارسی هشتم (۶ فصل • ۱۹ درس)
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch">
          <button
            type="button"
            onClick={() => navigate('lesson', { lessonViewMode: 'directory' })}
            className="text-right bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex items-center gap-gutter-md transition-colors duration-state-change hover:border-light-primary h-full cursor-pointer"
          >
            <div className="w-11 h-11 rounded-md bg-emerald-tint text-light-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                menu_book
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md text-light-on-surface">درسنامه کامل</h3>
              <p className="font-label text-label-md text-light-on-surface-variant">
                متن، معنی، املا و نمونه سؤال
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('glossary', { glossaryFilter: 'all' })}
            className="text-right bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex items-center gap-gutter-md transition-colors duration-state-change hover:border-light-primary h-full cursor-pointer"
          >
            <div className="w-11 h-11 rounded-md bg-antique-gold-soft text-light-secondary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                dictionary
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md text-light-on-surface">واژه‌نامه هوشمند</h3>
              <p className="font-label text-label-md text-light-on-surface-variant">
                معنی، فلش‌کارت و واژگان دشوار
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('library', { libraryCategory: 'poetry_forms' })}
            className="text-right bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex items-center gap-gutter-md transition-colors duration-state-change hover:border-light-primary h-full cursor-pointer"
          >
            <div className="w-11 h-11 rounded-md bg-emerald-tint text-light-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                category
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md text-light-on-surface">قالب‌ها و قلمروها</h3>
              <p className="font-label text-label-md text-light-on-surface-variant">
                غزل، قصیده، مثنوی و رباعی
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('lesson', { lessonViewMode: 'devices' })}
            className="text-right bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex items-center gap-gutter-md transition-colors duration-state-change hover:border-light-primary h-full cursor-pointer"
          >
            <div className="w-11 h-11 rounded-md bg-antique-gold-soft text-light-secondary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                auto_awesome
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md text-light-on-surface">آرایه‌های ادبی</h3>
              <p className="font-label text-label-md text-light-on-surface-variant">
                تشبیه، استعاره، کنایه و تلمیح
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('lesson', { lessonViewMode: 'grammar' })}
            className="text-right bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex items-center gap-gutter-md transition-colors duration-state-change hover:border-light-primary h-full cursor-pointer"
          >
            <div className="w-11 h-11 rounded-md bg-emerald-tint text-light-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                spellcheck
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md text-light-on-surface">دستور زبان فارسی</h3>
              <p className="font-label text-label-md text-light-on-surface-variant">
                گروه اسمی، صفت‌ها و اجزای جمله
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => navigate('library')}
            className="text-right bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex items-center gap-gutter-md transition-colors duration-state-change hover:border-light-primary h-full cursor-pointer"
          >
            <div className="w-11 h-11 rounded-md bg-antique-gold-soft text-light-secondary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                local_library
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md text-light-on-surface">کتابخانه ادبی</h3>
              <p className="font-label text-label-md text-light-on-surface-variant">
                مشاهیر، حکایت‌ها و امثال
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* 5. Performance Stats & Daily Literary Gem */}
      <section
        aria-label="آمار عملکرد و نکته ادبی روز"
        className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch"
      >
        {/* Performance Stats (3 Metrics) */}
        <div className="lg:col-span-5 grid grid-cols-3 lg:grid-cols-1 gap-gutter-md">
          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md md:p-gutter-lg flex flex-col lg:flex-row lg:items-center lg:justify-between gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-title-lg text-light-secondary"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                local_fire_department
              </span>
              <span className="font-label text-label-md text-light-on-surface-variant">استمرار مطالعه</span>
            </div>
            <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
              {toPersianDigits(streakDays)} روز
            </span>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md md:p-gutter-lg flex flex-col lg:flex-row lg:items-center lg:justify-between gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-title-lg text-light-primary"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                military_tech
              </span>
              <span className="font-label text-label-md text-light-on-surface-variant">میانگین آزمون</span>
            </div>
            <span className="font-headline text-headline-md text-light-primary tabular-nums">
              {quizHistory.length > 0 ? `${toPersianDigits(averageQuizScore)}٪` : '—'}
            </span>
          </article>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md md:p-gutter-lg flex flex-col lg:flex-row lg:items-center lg:justify-between gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-title-lg text-light-primary"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                bookmark_added
              </span>
              <span className="font-label text-label-md text-light-on-surface-variant">واژگان ذخیره‌شده</span>
            </div>
            <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
              {toPersianDigits(savedWords.length)} واژه
            </span>
          </article>
        </div>

        {/* Daily Literary Gem (نکته ادبی روز) */}
        <article className="lg:col-span-7 bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-xl flex flex-col justify-between gap-gutter-md h-full">
          <header className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-title-lg text-light-secondary" aria-hidden="true">
                format_quote
              </span>
              <h2 className="font-title text-title-lg text-light-on-surface">نکته ادبی روز</h2>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <span className="font-label text-label-md text-light-secondary bg-antique-gold-soft px-gutter-md py-gutter-xs rounded-full">
                {currentGem.badge}
              </span>
              <button
                type="button"
                onClick={() => setGemIndex((idx) => (idx + 1) % DAILY_GEMS.length)}
                title="نکته بعدی"
                aria-label="نکته ادبی بعدی"
                className="w-8 h-8 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center text-light-on-surface-variant hover:text-light-primary hover:border-light-primary transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  refresh
                </span>
              </button>
            </div>
          </header>

          <blockquote className="border-r-2 border-antique-gold pr-gutter-lg py-gutter-xs">
            <p className="font-title text-title-md text-light-on-surface leading-relaxed">
              {currentGem.quote}
            </p>
            <footer className="mt-gutter-xs">
              <cite className="font-label text-label-md text-light-on-surface-variant not-italic">
                {currentGem.source}
              </cite>
            </footer>
          </blockquote>

          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            {currentGem.explanation}
          </p>
        </article>
      </section>
    </main>
  );
};
