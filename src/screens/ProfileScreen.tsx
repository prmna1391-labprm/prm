import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { LESSONS, getLessonLabel, toPersianDigits } from '../data/curriculum';
import { SmartImage } from '../components/SmartImage';

export const ProfileScreen: React.FC = () => {
  const {
    studentName,
    avatarUrl,
    dailyGoalMinutes,
    xp,
    streakDays,
    overallProgressPercent,
    completedLessonsCount,
    totalLessonsCount,
    averageQuizScore,
    savedWords,
    getLessonProgress,
    levelInfo,
    quizHistory,
    navigate,
    resetAllData,
  } = useApp();

  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const xpRatio =
    levelInfo.nextLevel && levelInfo.targetXp > levelInfo.currentFloorXp
      ? Math.min(
          100,
          Math.max(
            0,
            Math.round(
              ((xp - levelInfo.currentFloorXp) /
                (levelInfo.targetXp - levelInfo.currentFloorXp)) *
                100
            )
          )
        )
      : 100;

  // Compute dynamic strengths & weaknesses
  const strengths: { title: string; detail: string }[] = [];
  if (completedLessonsCount >= 1) {
    strengths.push({
      title: 'مطالعهٔ منظم درس‌ها',
      detail: `${toPersianDigits(completedLessonsCount)} از ${toPersianDigits(totalLessonsCount)} درس خوانده‌شده`,
    });
  }
  if (quizHistory.length > 0 && averageQuizScore >= 70) {
    strengths.push({
      title: 'عملکرد خوب در آزمون‌ها',
      detail: `میانگین ${toPersianDigits(averageQuizScore)}٪ در ${toPersianDigits(quizHistory.length)} آزمون`,
    });
  }
  if (savedWords.length >= 5) {
    strengths.push({
      title: 'واژه‌نامهٔ شخصی پویا',
      detail: `${toPersianDigits(savedWords.length)} واژه ذخیره‌شده`,
    });
  }
  if (streakDays >= 3) {
    strengths.push({
      title: 'استمرار مطالعه',
      detail: `${toPersianDigits(streakDays)} روز پیاپی`,
    });
  }
  if (strengths.length === 0) {
    strengths.push({
      title: 'شروع مسیر یادگیری',
      detail: 'با خواندن اولین درس یا ثبت یک آزمون، نقطهٔ قوتت را بساز.',
    });
  }

  const unreadLessons = LESSONS.filter((l) => !getLessonProgress(l.id).read).slice(0, 3);

  const badges = [
    {
      title: 'اولین گام',
      desc: 'خواندن نخستین درس',
      icon: 'check_circle',
      got: completedLessonsCount >= 1,
    },
    {
      title: 'سخندان برگزیده',
      desc: 'رسیدن به سطح سخندان',
      icon: 'workspace_premium',
      got: xp >= 1200,
    },
    {
      title: 'استمرار ۷ روزه',
      desc: '۷ روز مطالعهٔ پیاپی',
      icon: 'local_fire_department',
      got: streakDays >= 7,
    },
    {
      title: 'استاد تشبیه',
      desc: 'قبولی در آزمون درس اول',
      icon: 'auto_awesome',
      got: getLessonProgress('l1').quiz >= 70,
    },
    {
      title: 'واژه‌شناس',
      desc: 'ذخیرهٔ ۱۰ واژه',
      icon: 'bookmark_added',
      got: savedWords.length >= 10,
    },
    {
      title: 'کتاب‌خوان',
      desc: 'خواندن ۵ درس کامل',
      icon: 'menu_book',
      got: completedLessonsCount >= 5,
    },
    {
      title: 'ادیب جوان',
      desc: 'رسیدن به سطح ادیب جوان',
      icon: 'military_tech',
      got: xp >= 1800,
    },
  ];

  return (
    <main className="max-w-5xl w-full mx-auto px-page-margin md:px-gutter-xl pt-gutter-xl flex flex-col gap-gutter-xl">
      {/* Student Identity Card */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg">
        <div className="flex items-center gap-gutter-lg">
          <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-light-primary shrink-0">
            <SmartImage
              src={avatarUrl}
              alt={`تصویر پروفایل ${studentName}`}
              className="w-full h-full object-cover"
              fallbackIcon="person"
            />
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-light-on-surface">{studentName}</h1>
            <span className="font-body text-body-md text-light-on-surface-variant">
              پایه هشتم • سطح {toPersianDigits(levelInfo.level)}: {levelInfo.title} • هدف روزانه{' '}
              {toPersianDigits(dailyGoalMinutes)} دقیقه
            </span>
            <div className="flex flex-wrap gap-gutter-xs mt-gutter-xs">
              <span className="px-gutter-md py-gutter-xs rounded-full bg-emerald-tint text-light-primary font-label text-label-md tabular-nums">
                {toPersianDigits(overallProgressPercent)}٪ پیشرفت کل ({toPersianDigits(completedLessonsCount)} از{' '}
                {toPersianDigits(totalLessonsCount)})
              </span>
              <span className="px-gutter-md py-gutter-xs rounded-full bg-antique-gold-soft text-light-secondary font-label text-label-md tabular-nums">
                {toPersianDigits(streakDays)} روز استمرار
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-gutter-sm md:w-72">
          <div className="flex justify-between text-label-md text-light-on-surface">
            <span>
              {levelInfo.nextTitle
                ? `تا سطح ${toPersianDigits(levelInfo.nextLevel!)} (${levelInfo.nextTitle})`
                : 'بالاترین سطح: استاد سخن'}
            </span>
            <span className="tabular-nums">
              {toPersianDigits(xp)} / {toPersianDigits(levelInfo.targetXp)} XP
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-light-surface-container-highest overflow-hidden">
            <div
              className="h-full bg-light-primary rounded-full transition-all duration-300"
              style={{ width: `${xpRatio}%` }}
            />
          </div>
          <button
            type="button"
            onClick={() => navigate('welcome')}
            className="mt-gutter-xs inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-md hover:border-light-primary hover:text-light-primary transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
              edit
            </span>
            <span>ویرایش پروفایل و هدف مطالعه</span>
          </button>
        </div>
      </section>

      {/* Strengths & Areas for Practice */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg text-light-primary">نقاط قوت</h2>
          <ul className="flex flex-col gap-gutter-sm text-body-md text-light-on-surface">
            {strengths.map((s, idx) => (
              <li key={idx} className="p-gutter-sm rounded-sm bg-emerald-tint flex flex-col gap-0.5">
                <span className="font-title text-title-md text-light-primary">{s.title}</span>
                <span className="font-label text-label-md text-light-on-surface-variant">
                  {s.detail}
                </span>
              </li>
            ))}
          </ul>
        </article>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg text-light-secondary">درس‌های پیش‌رو و نیازمند مرور</h2>
          <ul className="flex flex-col gap-gutter-sm text-body-md text-light-on-surface">
            {unreadLessons.length === 0 ? (
              <li>
                <button
                  type="button"
                  onClick={() => navigate('quiz', { startQuiz: { mode: 'final' } })}
                  className="w-full text-right p-gutter-sm rounded-sm bg-antique-gold-soft hover:opacity-90 transition-opacity cursor-pointer"
                >
                  همهٔ ۱۹ درس خوانده شده‌اند — آزمون جامع کتاب هشتم را امتحان کن!
                </button>
              </li>
            ) : (
              unreadLessons.map((l) => (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() =>
                      navigate('lesson', {
                        lessonId: l.id,
                        lessonViewMode: 'detail',
                        lessonTab: 'text',
                      })
                    }
                    className="w-full text-right p-gutter-sm rounded-sm bg-antique-gold-soft hover:opacity-90 transition-opacity cursor-pointer flex items-center justify-between gap-2"
                  >
                    <div className="flex flex-col">
                      <span className="font-title text-title-md text-light-on-surface">
                        {getLessonLabel(l)}
                      </span>
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        هنوز خوانده نشده است • {l.device.name}
                      </span>
                    </div>
                    <span className="material-symbols-outlined text-title-md text-light-secondary">
                      arrow_back
                    </span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </article>
      </section>

      {/* Honor Badges & Quiz History */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg">
        <article className="lg:col-span-6 bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg text-light-on-surface">نشان‌های افتخار</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-gutter-sm">
            {badges.map((b) => (
              <div
                key={b.title}
                className={`p-gutter-md rounded-md border border-light-outline-variant flex flex-col items-center text-center gap-gutter-xs ${
                  b.got ? 'bg-light-surface-container-lowest' : 'bg-light-surface-container-low opacity-65'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-headline-md ${
                    b.got ? 'text-light-secondary' : 'text-light-on-surface-variant'
                  }`}
                  style={b.got ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  aria-hidden="true"
                >
                  {b.got ? b.icon : 'lock'}
                </span>
                <span className="font-label text-label-md text-light-on-surface">{b.title}</span>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {b.desc}
                </span>
              </div>
            ))}
          </div>
        </article>

        <article className="lg:col-span-6 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-lg text-light-on-surface">تاریخچه آزمون‌ها</h2>
            <button
              type="button"
              onClick={() => navigate('quiz')}
              className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
            >
              آزمون جدید
            </button>
          </div>
          <div className="flex flex-col gap-gutter-sm">
            {quizHistory.length === 0 ? (
              <div className="p-gutter-lg rounded-md bg-light-surface-container-low text-center font-body text-body-md text-light-on-surface-variant">
                هنوز آزمونی ثبت نشده است.
              </div>
            ) : (
              quizHistory.slice(0, 5).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-gutter-md rounded-md bg-light-surface-container-low"
                >
                  <div className="flex flex-col">
                    <span className="font-label text-label-lg text-light-on-surface">
                      {item.title}
                    </span>
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      {item.meta}
                    </span>
                  </div>
                  <span className="font-headline text-title-lg text-light-primary tabular-nums">
                    {toPersianDigits(item.percent)}٪
                  </span>
                </div>
              ))
            )}
          </div>
        </article>
      </section>

      {/* Reset Progress Action */}
      <section className="flex justify-end pb-gutter-md">
        <button
          type="button"
          onClick={() => setResetConfirmOpen(true)}
          className="px-gutter-lg py-gutter-sm rounded-md border border-light-error/40 text-light-error font-label text-label-md hover:bg-light-error-container/40 transition-colors cursor-pointer"
        >
          حذف داده‌ها و شروع دوباره
        </button>
      </section>

      {/* Reset Confirmation Modal */}
      {resetConfirmOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-page-margin"
          role="dialog"
          aria-modal="true"
          aria-label="تایید حذف داده‌ها"
          onClick={(e) => {
            if (e.target === e.currentTarget) setResetConfirmOpen(false);
          }}
        >
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl max-w-md w-full p-gutter-xl shadow-xl flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              حذف داده‌ها و شروع دوباره؟
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              همهٔ پیشرفت درس‌ها، امتیازها (XP)، تاریخچه آزمون‌ها و واژه‌های ذخیره‌شده حذف می‌شوند و از ابتدا آغاز می‌کنی.
            </p>
            <div className="flex items-center justify-between gap-gutter-md mt-gutter-xs">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="flex-1 py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-container-low font-label text-label-lg text-light-on-surface hover:border-light-primary cursor-pointer"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={() => {
                  setResetConfirmOpen(false);
                  resetAllData();
                }}
                className="flex-1 py-gutter-sm rounded-md bg-light-error text-white font-label text-label-lg hover:opacity-90 cursor-pointer"
              >
                حذف و شروع دوباره
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
