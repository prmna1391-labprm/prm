import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { IMAGES, toPersianDigits } from '../data/curriculum';
import { SmartImage } from '../components/SmartImage';

export const WelcomeScreen: React.FC = () => {
  const {
    onboarded,
    studentName,
    avatarUrl,
    dailyGoalMinutes,
    grade,
    updateProfileSetup,
    navigate,
  } = useApp();

  const initialAvatarIndex = Math.max(
    0,
    IMAGES.avatars.findIndex((url) => url === avatarUrl)
  );
  const [selectedAvatarIdx, setSelectedAvatarIdx] = useState<number>(initialAvatarIndex);
  const [nameInput, setNameInput] = useState<string>(studentName || '');
  const [nameError, setNameError] = useState<string | null>(null);
  const [goalMinutes, setGoalMinutes] = useState<number>(dailyGoalMinutes);
  const [selectedGrade, setSelectedGrade] = useState<number>(grade);
  const [splashNote, setSplashNote] = useState<string>(
    'پلتفرم تخصصی آموزش تعاملی زبان و ادبیات فارسی دوره متوسطه اول'
  );

  const handleGradeSelect = (g: number) => {
    setSelectedGrade(g);
    if (g === 8) {
      setSplashNote('پایه هشتم انتخاب شد — آماده ورود به محیط یادگیری.');
    } else {
      setSplashNote(
        `محتوای پایه ${g === 7 ? 'هفتم' : 'نهم'} در نسخه بعدی افزوده می‌شود؛ فعلاً با پایه هشتم شروع کنید.`
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = nameInput.trim();
    if (!cleanName) {
      setNameError('لطفاً نام خود را وارد کن تا سفر یادگیری آغاز شود.');
      document.getElementById('student-name-input')?.focus();
      return;
    }
    setNameError(null);
    updateProfileSetup({
      name: cleanName,
      avatarUrl: IMAGES.avatars[selectedAvatarIdx] || IMAGES.avatars[0],
      dailyGoalMinutes: goalMinutes,
      grade: selectedGrade,
    });
    navigate('home');
  };

  return (
    <div className="min-h-screen w-full bg-light-surface text-light-on-surface">
      <main className="min-h-screen w-full flex flex-col items-center justify-between px-page-margin md:px-gutter-xl py-section max-w-lg mx-auto gap-gutter-xl">
        {/* Top Brand Identity & App Icon */}
        <header className="flex flex-col items-center text-center gap-gutter-md pt-gutter-lg w-full">
          <div className="w-28 h-28 rounded-xl overflow-hidden shadow-sm border border-light-outline-variant bg-light-surface-container-low">
            <SmartImage
              src={IMAGES.logo}
              alt="لوگوی رسمی شیرین‌سخن: کتاب باز، قلم و حباب سخن"
              className="w-full h-full object-cover"
              fallbackIcon="auto_stories"
            />
          </div>

          <div className="flex flex-col items-center gap-gutter-xs mt-gutter-xs">
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-primary">
              شیرین‌سخن
            </h1>
            <span className="font-label text-label-md text-light-secondary tracking-wider">
              SHIRIN SOKHAN
            </span>
            <p className="font-title text-title-md text-light-on-surface mt-gutter-xs text-balance">
              زبان فارسی را زندگی کن، نه فقط حفظ.
            </p>
          </div>
        </header>

        {/* Value Pillars */}
        <section aria-label="ویژگی‌های پلتفرم" className="w-full grid grid-cols-3 gap-gutter-sm">
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-md flex flex-col items-center text-center gap-gutter-xs">
            <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
              menu_book
            </span>
            <span className="font-label text-label-md text-light-on-surface">درسنامه دقیق</span>
          </div>
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-md flex flex-col items-center text-center gap-gutter-xs">
            <span className="material-symbols-outlined text-headline-md text-light-secondary" aria-hidden="true">
              auto_awesome
            </span>
            <span className="font-label text-label-md text-light-on-surface">آرایه و واژه‌نامه</span>
          </div>
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-md flex flex-col items-center text-center gap-gutter-xs">
            <span className="material-symbols-outlined text-headline-md text-light-primary" aria-hidden="true">
              quiz
            </span>
            <span className="font-label text-label-md text-light-on-surface">آزمون استاندارد</span>
          </div>
        </section>

        <form onSubmit={handleSubmit} className="w-full flex flex-col gap-gutter-xl">
          {/* Student Profile Setup (Avatar, Name, Daily Goal) */}
          <section
            aria-label="ساخت پروفایل دانش‌آموز"
            className="w-full bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-lg"
          >
            <div className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface">پروفایل من</h2>
              <span className="font-label text-label-md text-light-primary bg-emerald-tint px-gutter-sm py-gutter-xs rounded-full">
                شخصی‌سازی
              </span>
            </div>

            {/* Avatar Picker */}
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-lg text-light-on-surface">انتخاب آواتار</span>
              <div className="grid grid-cols-4 gap-gutter-sm" role="radiogroup" aria-label="انتخاب آواتار دانش‌آموز">
                {IMAGES.avatars.map((src, idx) => {
                  const isSelected = selectedAvatarIdx === idx;
                  const labels = ['آواتار اول', 'آواتار دوم', 'آواتار سوم', 'آواتار چهارم'];
                  return (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setSelectedAvatarIdx(idx)}
                      aria-pressed={isSelected}
                      className={`relative rounded-full p-gutter-xs bg-light-surface-container-lowest transition-all duration-state-change cursor-pointer ${
                        isSelected
                          ? 'border-2 border-light-primary shadow-sm'
                          : 'border border-light-outline-variant hover:border-light-primary'
                      }`}
                    >
                      <SmartImage
                        src={src}
                        alt={labels[idx]}
                        className="w-full aspect-square rounded-full object-cover"
                        fallbackIcon="person"
                      />
                      {isSelected && (
                        <span className="absolute -bottom-1 -left-1 w-5 h-5 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center">
                          <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                            check
                          </span>
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Student Name Input */}
            <div className="flex flex-col gap-gutter-xs">
              <label htmlFor="student-name-input" className="font-label text-label-lg text-light-on-surface">
                نام و نام خانوادگی
              </label>
              <input
                id="student-name-input"
                type="text"
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  if (nameError) setNameError(null);
                }}
                placeholder="مثلاً: سارا محمدی"
                aria-invalid={Boolean(nameError)}
                className={`w-full rounded-md border bg-light-surface-container-lowest px-gutter-md py-gutter-md font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-2 transition-colors duration-state-change ${
                  nameError
                    ? 'border-light-error focus:ring-light-error'
                    : 'border-light-outline-variant focus:ring-light-primary focus:border-light-primary'
                }`}
              />
              {nameError && (
                <span className="font-label text-label-md text-light-error">{nameError}</span>
              )}
            </div>

            {/* Daily Study Goal Slider */}
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <label htmlFor="daily-goal-range" className="font-label text-label-lg text-light-on-surface">
                  هدف مطالعه روزانه
                </label>
                <span className="font-label text-label-md text-light-primary bg-emerald-tint px-gutter-md py-gutter-xs rounded-full tabular-nums">
                  {toPersianDigits(goalMinutes)} دقیقه در روز
                </span>
              </div>
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-xs">
                <input
                  id="daily-goal-range"
                  type="range"
                  min={5}
                  max={60}
                  step={5}
                  value={goalMinutes}
                  onChange={(e) => setGoalMinutes(Number(e.target.value))}
                  className="w-full h-2 rounded-full appearance-none cursor-pointer bg-light-surface-container-high accent-light-primary focus:outline-none focus:ring-2 focus:ring-light-primary"
                />
                <div className="flex items-center justify-between text-light-on-surface-variant font-label text-label-sm tabular-nums">
                  <span>۵ دقیقه</span>
                  <span>۳۰ دقیقه</span>
                  <span>۶۰ دقیقه</span>
                </div>
              </div>
            </div>
          </section>

          {/* Grade Selection (Multi-grade Architecture) */}
          <section aria-label="انتخاب پایه تحصیلی" className="w-full flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-light-on-surface">انتخاب پایه تحصیلی</h2>

            <button
              type="button"
              onClick={() => handleGradeSelect(8)}
              className="w-full text-right p-gutter-lg rounded-lg bg-light-surface-container-lowest border-2 border-light-primary shadow-sm flex items-center justify-between gap-gutter-md cursor-pointer"
            >
              <div className="flex flex-col gap-gutter-xs">
                <div className="flex items-center gap-gutter-sm">
                  <span className="font-title text-title-md text-light-on-surface">پایه هشتم</span>
                  <span className="font-label text-label-md text-light-primary bg-emerald-tint px-gutter-sm py-gutter-xs rounded-full">
                    نسخه فعال
                  </span>
                </div>
                <span className="font-label text-label-md text-light-on-surface-variant">
                  محتوای کامل کتاب فارسی هشتم همراه با آزمون و کتابخانه
                </span>
              </div>
              <span
                className="material-symbols-outlined text-headline-md text-light-primary"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                check_circle
              </span>
            </button>

            <div className="grid grid-cols-2 gap-gutter-sm">
              <button
                type="button"
                onClick={() => handleGradeSelect(7)}
                className={`text-right p-gutter-md rounded-lg bg-light-surface-container-low border flex flex-col gap-gutter-xs hover:border-light-primary transition-colors duration-state-change cursor-pointer ${
                  selectedGrade === 7 ? 'border-light-secondary' : 'border-light-outline-variant'
                }`}
              >
                <div className="flex items-center justify-between gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface">پایه هفتم</span>
                  <span className="font-label text-label-md text-light-secondary bg-antique-gold-soft px-gutter-sm py-gutter-xs rounded-full">
                    به‌زودی
                  </span>
                </div>
                <span className="font-label text-label-md text-light-on-surface-variant">توسعه آینده</span>
              </button>

              <button
                type="button"
                onClick={() => handleGradeSelect(9)}
                className={`text-right p-gutter-md rounded-lg bg-light-surface-container-low border flex flex-col gap-gutter-xs hover:border-light-primary transition-colors duration-state-change cursor-pointer ${
                  selectedGrade === 9 ? 'border-light-secondary' : 'border-light-outline-variant'
                }`}
              >
                <div className="flex items-center justify-between gap-gutter-xs">
                  <span className="font-label text-label-lg text-light-on-surface">پایه نهم</span>
                  <span className="font-label text-label-md text-light-secondary bg-antique-gold-soft px-gutter-sm py-gutter-xs rounded-full">
                    به‌زودی
                  </span>
                </div>
                <span className="font-label text-label-md text-light-on-surface-variant">توسعه آینده</span>
              </button>
            </div>
          </section>

          {/* Primary Entry Action */}
          <footer className="w-full flex flex-col gap-gutter-sm pb-gutter-md">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-gutter-lg rounded-lg bg-light-primary text-light-on-primary font-label text-label-lg transition-colors duration-state-change hover:bg-light-primary-container shadow-sm cursor-pointer"
            >
              <span>{onboarded ? 'ذخیره تغییرات و ادامه' : 'شروع سفر یادگیری'}</span>
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                arrow_back
              </span>
            </button>
            <p className="font-label text-label-md text-light-on-surface-variant text-center">
              {splashNote}
            </p>
          </footer>
        </form>
      </main>
    </div>
  );
};
