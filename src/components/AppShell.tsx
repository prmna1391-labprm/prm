import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { IMAGES, toPersianDigits } from '../data/curriculum';
import type { ScreenId } from '../types';
import { SmartImage } from './SmartImage';

interface AppShellProps {
  children: React.ReactNode;
  quizTimerSeconds?: number | null;
}

const SIDEBAR_ITEMS: { id: ScreenId; label: string; icon: string }[] = [
  { id: 'home', label: 'خانه', icon: 'home' },
  { id: 'lesson', label: 'درسنامه و آموزش', icon: 'menu_book' },
  { id: 'glossary', label: 'واژه‌نامه هوشمند', icon: 'dictionary' },
  { id: 'quiz', label: 'آزمون‌ساز', icon: 'quiz' },
  { id: 'library', label: 'کتابخانه ادبی', icon: 'local_library' },
  { id: 'profile', label: 'پروفایل دانش‌آموز', icon: 'person' },
];

const MOBILE_NAV_ITEMS: { id: ScreenId; label: string; icon: string }[] = [
  { id: 'home', label: 'خانه', icon: 'home' },
  { id: 'lesson', label: 'درس‌ها', icon: 'menu_book' },
  { id: 'glossary', label: 'واژه‌نامه', icon: 'dictionary' },
  { id: 'quiz', label: 'آزمون', icon: 'quiz' },
  { id: 'library', label: 'کتابخانه', icon: 'local_library' },
  { id: 'profile', label: 'پروفایل', icon: 'person' },
];

function getSidebarNote(screen: ScreenId, levelTitle: string): { title: string; body: string } {
  switch (screen) {
    case 'quiz':
      return {
        title: 'نسخه پایه هشتم',
        body: 'تحلیل هوشمند پاسخ‌ها پس از هر پرسش.',
      };
    case 'library':
      return {
        title: 'گنجینه ادب فارسی',
        body: 'آشنایی با شاعران، حکایت‌ها و امثال فارسی.',
      };
    case 'glossary':
      return {
        title: 'نسخه پایه هشتم',
        body: 'واژگان برگزیده تمامی دروس پایه هشتم.',
      };
    case 'profile':
      return {
        title: 'مسیر رشد',
        body:
          levelTitle === 'ادیب جوان'
            ? 'تبریک! به سطح ۵: ادیب جوان رسیدید.'
            : 'آماده ارتقا به سطح ۵: ادیب جوان',
      };
    default:
      return {
        title: 'نسخه پایه هشتم',
        body: 'محتوای پایه‌های هفتم و نهم به‌زودی افزوده می‌شود.',
      };
  }
}

function getHeaderTitle(screen: ScreenId): string {
  switch (screen) {
    case 'lesson':
      return 'درسنامه و آموزش پایه هشتم';
    case 'glossary':
      return 'واژه‌نامه هوشمند فارسی هشتم';
    case 'quiz':
      return 'آزمون‌ساز هوشمند پایه هشتم';
    case 'library':
      return 'کتابخانه ادبی شیرین‌سخن';
    case 'profile':
      return 'پروفایل و دستاوردهای دانش‌آموز';
    default:
      return 'شیرین‌سخن';
  }
}

export const AppShell: React.FC<AppShellProps> = ({ children, quizTimerSeconds }) => {
  const {
    screen,
    navigate,
    grade,
    selectGrade,
    xp,
    avatarUrl,
    studentName,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    levelInfo,
    toastMessage,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    if (notifOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [notifOpen]);

  const sidebarNote = getSidebarNote(screen, levelInfo.title);

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    const mm = String(mins).padStart(2, '0');
    const ss = String(secs).padStart(2, '0');
    return `${toPersianDigits(mm)}:${toPersianDigits(ss)}`;
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface">
      {/* Desktop Sidebar Navigation */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:h-screen bg-light-surface-container-low border-l border-light-outline-variant p-gutter-xl justify-between sticky top-0">
        <div className="flex flex-col gap-gutter-xl">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="flex items-center gap-gutter-md text-right focus-visible:outline-2 focus-visible:outline-light-primary rounded-md"
          >
            <div className="w-10 h-10 rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container-low shrink-0">
              <SmartImage
                src={IMAGES.logo}
                alt="لوگوی شیرین‌سخن"
                className="w-full h-full object-cover"
                fallbackIcon="auto_stories"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-title-lg text-light-on-surface leading-tight">
                شیرین‌سخن
              </span>
              <span className="font-label text-label-md text-light-on-surface-variant">
                ادبیات فارسی متوسطه اول
              </span>
            </div>
          </button>

          {/* Primary Navigation */}
          <nav aria-label="منوی اصلی" className="flex flex-col gap-gutter-xs">
            {SIDEBAR_ITEMS.map((item) => {
              const isActive = screen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-gutter-md px-gutter-lg py-gutter-md rounded-md font-label text-label-lg transition-colors duration-state-change text-right whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-emerald-tint text-light-primary'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface'
                  }`}
                >
                  <span
                    className="material-symbols-outlined text-title-lg"
                    style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Grade Architecture Indicator */}
        <div className="p-gutter-lg rounded-lg bg-light-surface-container-lowest border border-light-outline-variant flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-primary">{sidebarNote.title}</span>
          <p className="font-body text-label-md text-light-on-surface-variant">{sidebarNote.body}</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-24 lg:pb-gutter-xl">
        {/* Top Header */}
        <header className="bg-light-surface border-b border-light-outline-variant px-page-margin md:px-gutter-xl py-gutter-md sticky top-0 z-20">
          <div className="max-w-5xl mx-auto flex items-center justify-between gap-gutter-md">
            {/* Mobile Brand Mark & Title */}
            <button
              type="button"
              onClick={() => navigate('home')}
              className="flex items-center gap-gutter-sm lg:hidden"
            >
              <div className="w-9 h-9 rounded-md overflow-hidden border border-light-outline-variant bg-light-surface-container-low shrink-0">
                <SmartImage
                  src={IMAGES.logo}
                  alt="لوگوی شیرین‌سخن"
                  className="w-full h-full object-cover"
                  fallbackIcon="auto_stories"
                />
              </div>
              <span className="font-headline text-title-md text-light-on-surface">شیرین‌سخن</span>
            </button>

            {/* Desktop Context Zone */}
            {screen === 'home' ? (
              <div className="hidden lg:flex items-center gap-gutter-sm">
                <span className="font-label text-label-md text-light-on-surface-variant">
                  پایه تحصیلی:
                </span>
                <div
                  className="inline-flex p-gutter-xs rounded-md bg-light-surface-container-high gap-gutter-xs"
                  role="group"
                  aria-label="انتخاب پایه تحصیلی"
                >
                  <button
                    type="button"
                    onClick={() => selectGrade(8)}
                    className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-md transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                      grade === 8
                        ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    پایه هشتم
                  </button>
                  <button
                    type="button"
                    onClick={() => selectGrade(7)}
                    className="px-gutter-md py-gutter-xs rounded-sm text-light-on-surface-variant hover:text-light-on-surface font-label text-label-md transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    هفتم (به‌زودی)
                  </button>
                  <button
                    type="button"
                    onClick={() => selectGrade(9)}
                    className="px-gutter-md py-gutter-xs rounded-sm text-light-on-surface-variant hover:text-light-on-surface font-label text-label-md transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    نهم (به‌زودی)
                  </button>
                </div>
              </div>
            ) : (
              <div className="hidden lg:flex items-center gap-gutter-sm">
                <span className="font-headline text-title-md text-light-on-surface">
                  {getHeaderTitle(screen)}
                </span>
              </div>
            )}

            {/* Status Badges & Student Avatar */}
            <div className="flex items-center gap-gutter-sm">
              {typeof quizTimerSeconds === 'number' && screen === 'quiz' ? (
                <span
                  className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full font-label text-label-md tabular-nums ${
                    quizTimerSeconds <= 60
                      ? 'bg-light-error-container text-light-on-error-container'
                      : 'bg-emerald-tint text-light-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                    timer
                  </span>
                  <span>{formatTimer(quizTimerSeconds)}</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => navigate('profile')}
                  title="مشاهده سطح و امتیازات"
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-antique-gold-soft text-light-on-secondary-container font-label text-label-md tabular-nums cursor-pointer hover:opacity-90 transition-opacity"
                >
                  <span
                    className="material-symbols-outlined text-label-lg text-light-secondary"
                    aria-hidden="true"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    workspace_premium
                  </span>
                  <span>{toPersianDigits(xp)} XP</span>
                </button>
              )}

              {(screen === 'home' || screen === 'lesson') && (
                <div className="relative" ref={notifRef}>
                  <button
                    type="button"
                    aria-label="اعلان‌ها"
                    aria-expanded={notifOpen}
                    onClick={() => setNotifOpen((o) => !o)}
                    className="relative inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant transition-colors duration-state-change hover:bg-light-surface-container-low cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      notifications
                    </span>
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 left-1.5 w-2 h-2 rounded-full bg-antique-gold" />
                    )}
                  </button>

                  {notifOpen && (
                    <div className="absolute left-0 mt-2 w-80 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-lg p-gutter-lg z-40 flex flex-col gap-gutter-md">
                      <div className="flex items-center justify-between gap-2 border-b border-light-outline-variant pb-gutter-sm">
                        <span className="font-title text-title-md text-light-on-surface">
                          اعلان‌های یادگیری
                        </span>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllNotificationsRead}
                            className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
                          >
                            خواندن همه
                          </button>
                        )}
                      </div>
                      <div className="flex flex-col gap-gutter-sm">
                        {notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              markNotificationRead(n.id);
                              setNotifOpen(false);
                              if (n.targetScreen) navigate(n.targetScreen);
                            }}
                            className={`text-right p-gutter-sm rounded-md transition-colors cursor-pointer flex flex-col gap-1 ${
                              n.read
                                ? 'bg-light-surface-container-low opacity-75'
                                : 'bg-emerald-tint/60 hover:bg-emerald-tint'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-label text-label-lg text-light-on-surface">
                                {n.title}
                              </span>
                              <span className="font-label text-label-sm text-light-on-surface-variant">
                                {n.time}
                              </span>
                            </div>
                            <p className="font-body text-label-md text-light-on-surface-variant">
                              {n.detail}
                            </p>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => navigate('profile')}
                aria-label={`پروفایل ${studentName}`}
                className="w-9 h-9 rounded-full overflow-hidden border border-light-outline-variant shrink-0 cursor-pointer hover:border-light-primary transition-colors"
              >
                <SmartImage
                  src={avatarUrl}
                  alt={`تصویر پروفایل ${studentName}`}
                  className="w-full h-full object-cover"
                  fallbackIcon="person"
                />
              </button>
            </div>
          </div>
        </header>

        {children}
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="ناوبری پایین موبایل"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-gutter-sm py-gutter-xs"
      >
        <div className="grid grid-cols-6 items-center max-w-md mx-auto">
          {MOBILE_NAV_ITEMS.map((item) => {
            const isActive = screen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs cursor-pointer ${
                  isActive
                    ? 'text-light-primary'
                    : 'text-light-on-surface-variant hover:text-light-primary'
                }`}
              >
                <span
                  className="material-symbols-outlined text-headline-md"
                  style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  aria-hidden="true"
                >
                  {item.icon}
                </span>
                <span className="font-label text-label-md whitespace-nowrap">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Interactive Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 bg-light-inverse-surface text-light-inverse-on-surface px-gutter-xl py-gutter-md rounded-full shadow-md font-label text-label-lg whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};
