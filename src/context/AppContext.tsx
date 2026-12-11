import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  IMAGES,
  INITIAL_NOTIFICATIONS,
  LESSONS,
  LEVELS,
  MISSIONS,
  toPersianDigits,
} from '../data/curriculum';
import type {
  LessonProgressEntry,
  LessonTabId,
  LessonViewMode,
  LibraryCategoryId,
  NotificationItem,
  QuizHistoryRecord,
  QuizModeId,
  ScreenId,
} from '../types';

export interface QuizStartRequest {
  mode: QuizModeId;
  lessonId?: string;
  nonce: number;
}

interface NavigateOptions {
  lessonId?: string;
  lessonViewMode?: LessonViewMode;
  lessonTab?: LessonTabId;
  glossaryFilter?: string;
  libraryCategory?: LibraryCategoryId;
  startQuiz?: { mode: QuizModeId; lessonId?: string };
}

interface AppContextValue {
  screen: ScreenId;
  onboarded: boolean;
  navigate: (next: ScreenId, options?: NavigateOptions) => void;
  activeLessonId: string;
  setActiveLessonId: (id: string) => void;
  lessonViewMode: LessonViewMode;
  setLessonViewMode: (mode: LessonViewMode) => void;
  activeLessonTab: LessonTabId;
  setActiveLessonTab: (tab: LessonTabId) => void;
  glossaryFilter: string;
  setGlossaryFilter: (filter: string) => void;
  activeLibraryCategory: LibraryCategoryId;
  setActiveLibraryCategory: (cat: LibraryCategoryId) => void;
  pendingQuizRequest: QuizStartRequest | null;
  clearPendingQuizRequest: () => void;

  studentName: string;
  avatarUrl: string;
  dailyGoalMinutes: number;
  grade: number;
  xp: number;
  streakDays: number;
  lessonProgressMap: Record<string, LessonProgressEntry>;
  getLessonProgress: (lessonId: string) => LessonProgressEntry;
  savedWords: string[];
  toggleSavedWord: (word: string) => void;
  talkNotes: Record<string, Record<number, string>>;
  updateTalkNote: (lessonId: string, promptIndex: number, value: string) => void;
  missionsDone: string[];
  completeMission: (missionId: 'm1' | 'm2' | 'm3', silent?: boolean) => void;
  quizHistory: QuizHistoryRecord[];
  notifications: NotificationItem[];

  updateProfileSetup: (data: {
    name: string;
    avatarUrl: string;
    dailyGoalMinutes: number;
    grade: number;
  }) => void;
  selectGrade: (grade: number) => void;
  markLessonRead: (lessonId: string) => void;
  recordQuizResult: (
    title: string,
    modeLabel: string,
    score: number,
    total: number,
    xpEarned: number,
    lessonId?: string
  ) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  resetAllData: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;

  overallProgressPercent: number;
  completedLessonsCount: number;
  totalLessonsCount: number;
  averageQuizScore: number;
  levelInfo: {
    level: number;
    title: string;
    nextLevel: number | null;
    nextTitle: string | null;
    targetXp: number;
    currentFloorXp: number;
  };
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEYS = {
  onboarded: 'shirin_onboarded_v3',
  name: 'shirin_student_name_v3',
  avatar: 'shirin_student_avatar_v3',
  goal: 'shirin_daily_goal_v3',
  grade: 'shirin_grade_v3',
  xp: 'shirin_sokhan_xp_v3',
  streak: 'shirin_streak_days_v3',
  lastVisit: 'shirin_last_visit_v3',
  lastLesson: 'shirin_last_lesson_v3',
  progress: 'shirin_lesson_progress_v3',
  savedWords: 'shirin_saved_words_v3',
  talkNotes: 'shirin_talk_notes_v3',
  missions: 'shirin_missions_v3',
  quizHistory: 'shirin_quiz_history_v3',
};

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function dayDiff(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
}

function safeGetStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in sandboxed contexts
  }
}

function safeRemoveStorage(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore storage errors
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [onboarded, setOnboarded] = useState<boolean>(
    () => safeGetStorage(STORAGE_KEYS.onboarded) === 'true'
  );
  const [screen, setScreen] = useState<ScreenId>(() =>
    safeGetStorage(STORAGE_KEYS.onboarded) === 'true' ? 'home' : 'welcome'
  );
  const [activeLessonId, setActiveLessonId] = useState<string>(
    () => safeGetStorage(STORAGE_KEYS.lastLesson) || 's1'
  );
  const [lessonViewMode, setLessonViewMode] = useState<LessonViewMode>('detail');
  const [activeLessonTab, setActiveLessonTab] = useState<LessonTabId>('text');
  const [glossaryFilter, setGlossaryFilter] = useState<string>('all');
  const [activeLibraryCategory, setActiveLibraryCategory] =
    useState<LibraryCategoryId>('poetry_forms');
  const [pendingQuizRequest, setPendingQuizRequest] = useState<QuizStartRequest | null>(null);

  const [studentName, setStudentName] = useState<string>(
    () => safeGetStorage(STORAGE_KEYS.name) || ''
  );
  const [avatarUrl, setAvatarUrl] = useState<string>(
    () => safeGetStorage(STORAGE_KEYS.avatar) || IMAGES.avatars[0]
  );
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<number>(() => {
    const saved = safeGetStorage(STORAGE_KEYS.goal);
    return saved ? Number(saved) || 20 : 20;
  });
  const [grade, setGrade] = useState<number>(() => {
    const saved = safeGetStorage(STORAGE_KEYS.grade);
    return saved ? Number(saved) || 8 : 8;
  });
  const [xp, setXp] = useState<number>(() => {
    const saved = safeGetStorage(STORAGE_KEYS.xp);
    return saved !== null ? Number(saved) : 0;
  });
  const [streakDays, setStreakDays] = useState<number>(() => {
    const isOnboarded = safeGetStorage(STORAGE_KEYS.onboarded) === 'true';
    if (!isOnboarded) return 0;
    const savedStreak = safeGetStorage(STORAGE_KEYS.streak);
    const savedVisit = safeGetStorage(STORAGE_KEYS.lastVisit);
    const baseStreak = savedStreak ? Number(savedStreak) || 1 : 1;
    const today = todayIso();
    if (!savedVisit) {
      safeSetStorage(STORAGE_KEYS.lastVisit, today);
      safeSetStorage(STORAGE_KEYS.streak, String(baseStreak));
      return baseStreak;
    }
    if (savedVisit !== today) {
      const diff = dayDiff(savedVisit, today);
      const nextStreak = diff === 1 ? baseStreak + 1 : diff > 1 ? 1 : baseStreak;
      safeSetStorage(STORAGE_KEYS.lastVisit, today);
      safeSetStorage(STORAGE_KEYS.streak, String(nextStreak));
      return nextStreak;
    }
    return baseStreak;
  });

  const [lessonProgressMap, setLessonProgressMap] = useState<Record<string, LessonProgressEntry>>(
    () => {
      const saved = safeGetStorage(STORAGE_KEYS.progress);
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch {
          return {};
        }
      }
      return {};
    }
  );

  const [savedWords, setSavedWords] = useState<string[]>(() => {
    const saved = safeGetStorage(STORAGE_KEYS.savedWords);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [];
  });

  const [talkNotes, setTalkNotes] = useState<Record<string, Record<number, string>>>(() => {
    const saved = safeGetStorage(STORAGE_KEYS.talkNotes);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return {};
      }
    }
    return {};
  });

  const [missionsDone, setMissionsDone] = useState<string[]>(() => {
    const today = todayIso();
    const saved = safeGetStorage(STORAGE_KEYS.missions);
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as { date?: string; done?: string[] };
        if (parsed.date === today && Array.isArray(parsed.done)) {
          return parsed.done;
        }
      } catch {
        return [];
      }
    }
    return [];
  });

  const [quizHistory, setQuizHistory] = useState<QuizHistoryRecord[]>(() => {
    const saved = safeGetStorage(STORAGE_KEYS.quizHistory);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [];
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const updateActiveLesson = useCallback((id: string) => {
    setActiveLessonId(id);
    safeSetStorage(STORAGE_KEYS.lastLesson, id);
  }, []);

  const addXpAmount = useCallback((amount: number) => {
    if (amount <= 0) return;
    setXp((prev) => {
      const next = prev + amount;
      safeSetStorage(STORAGE_KEYS.xp, String(next));
      return next;
    });
  }, []);

  const completeMission = useCallback(
    (missionId: 'm1' | 'm2' | 'm3', silent = false) => {
      setMissionsDone((prev) => {
        if (prev.includes(missionId)) return prev;
        const next = [...prev, missionId];
        safeSetStorage(STORAGE_KEYS.missions, JSON.stringify({ date: todayIso(), done: next }));
        const def = MISSIONS.find((m) => m.id === missionId);
        if (def) {
          addXpAmount(def.xp);
          if (!silent) {
            showToast(`مأموریت «${def.text}» تکمیل شد! +${toPersianDigits(def.xp)} XP`);
          }
        }
        return next;
      });
    },
    [addXpAmount, showToast]
  );

  const navigate = useCallback(
    (next: ScreenId, options?: NavigateOptions) => {
      if (options?.lessonId) {
        updateActiveLesson(options.lessonId);
      }
      if (options?.lessonViewMode) {
        setLessonViewMode(options.lessonViewMode);
      } else if (options?.lessonId) {
        setLessonViewMode('detail');
      }
      if (options?.lessonTab) {
        setActiveLessonTab(options.lessonTab);
      }
      if (options?.glossaryFilter) {
        setGlossaryFilter(options.glossaryFilter);
      }
      if (options?.libraryCategory) {
        setActiveLibraryCategory(options.libraryCategory);
      }
      if (options?.startQuiz) {
        setPendingQuizRequest({
          mode: options.startQuiz.mode,
          lessonId: options.startQuiz.lessonId,
          nonce: Date.now(),
        });
      }
      setScreen(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [updateActiveLesson]
  );

  const clearPendingQuizRequest = useCallback(() => {
    setPendingQuizRequest(null);
  }, []);

  const updateProfileSetup = useCallback(
    (data: { name: string; avatarUrl: string; dailyGoalMinutes: number; grade: number }) => {
      const cleanName = data.name.trim();
      setStudentName(cleanName);
      setAvatarUrl(data.avatarUrl);
      setDailyGoalMinutes(data.dailyGoalMinutes);
      if (data.grade === 8) setGrade(8);

      const wasOnboarded = onboarded;
      setOnboarded(true);
      safeSetStorage(STORAGE_KEYS.onboarded, 'true');
      safeSetStorage(STORAGE_KEYS.name, cleanName);
      safeSetStorage(STORAGE_KEYS.avatar, data.avatarUrl);
      safeSetStorage(STORAGE_KEYS.goal, String(data.dailyGoalMinutes));
      safeSetStorage(STORAGE_KEYS.grade, String(data.grade));

      if (!wasOnboarded) {
        const today = todayIso();
        setStreakDays(1);
        safeSetStorage(STORAGE_KEYS.streak, '1');
        safeSetStorage(STORAGE_KEYS.lastVisit, today);
        showToast(`خوش آمدی، ${cleanName}! سفر یادگیری از صفر آغاز شد.`);
      } else {
        showToast(`تغییرات پروفایل، ${cleanName} ذخیره شد.`);
      }
    },
    [onboarded, showToast]
  );

  const selectGrade = useCallback(
    (g: number) => {
      if (g === 7 || g === 9) {
        showToast(`محتوای پایه‌های هفتم و نهم به‌زودی افزوده می‌شود.`);
      } else {
        setGrade(8);
        safeSetStorage(STORAGE_KEYS.grade, '8');
        showToast('پایه هشتم فعال است.');
      }
    },
    [showToast]
  );

  const getLessonProgress = useCallback(
    (lessonId: string): LessonProgressEntry => {
      return lessonProgressMap[lessonId] || { read: false, quiz: 0, quizDone: false };
    },
    [lessonProgressMap]
  );

  const toggleSavedWord = useCallback(
    (word: string) => {
      setSavedWords((prev) => {
        const exists = prev.includes(word);
        const next = exists ? prev.filter((w) => w !== word) : [...prev, word];
        safeSetStorage(STORAGE_KEYS.savedWords, JSON.stringify(next));
        showToast(exists ? 'واژه از ذخیره‌شده‌ها حذف شد.' : 'واژه در واژه‌نامهٔ تو ذخیره شد.');
        return next;
      });
    },
    [showToast]
  );

  const updateTalkNote = useCallback((lessonId: string, promptIndex: number, value: string) => {
    setTalkNotes((prev) => {
      const lessonNotes = prev[lessonId] || {};
      const next = {
        ...prev,
        [lessonId]: {
          ...lessonNotes,
          [promptIndex]: value,
        },
      };
      safeSetStorage(STORAGE_KEYS.talkNotes, JSON.stringify(next));
      return next;
    });
  }, []);

  const markLessonRead = useCallback(
    (lessonId: string) => {
      const current = lessonProgressMap[lessonId] || { read: false, quiz: 0, quizDone: false };
      if (current.read) {
        showToast('این درس پیش‌تر به عنوان خوانده‌شده ثبت شده است.');
        return;
      }
      const nextMap = {
        ...lessonProgressMap,
        [lessonId]: { ...current, read: true },
      };
      setLessonProgressMap(nextMap);
      safeSetStorage(STORAGE_KEYS.progress, JSON.stringify(nextMap));
      completeMission('m2', true);
      addXpAmount(15);
      showToast('آفرین! درس به‌عنوان خوانده‌شده ثبت شد. +۱۵ XP');
    },
    [lessonProgressMap, completeMission, addXpAmount, showToast]
  );

  const recordQuizResult = useCallback(
    (
      title: string,
      modeLabel: string,
      score: number,
      total: number,
      xpEarned: number,
      lessonId?: string
    ) => {
      const percent = total > 0 ? Math.round((score / total) * 100) : 0;
      const dateFa = new Date().toLocaleDateString('fa-IR');
      const record: QuizHistoryRecord = {
        id: `quiz-${Date.now()}`,
        title,
        meta: `${dateFa} • ${modeLabel}`,
        percent,
        total,
        date: dateFa,
      };
      setQuizHistory((prev) => {
        const next = [record, ...prev].slice(0, 20);
        safeSetStorage(STORAGE_KEYS.quizHistory, JSON.stringify(next));
        return next;
      });
      if (lessonId) {
        setLessonProgressMap((prev) => {
          const cur = prev[lessonId] || { read: false, quiz: 0, quizDone: false };
          const nextMap = {
            ...prev,
            [lessonId]: {
              ...cur,
              quiz: Math.max(cur.quiz, percent),
              quizDone: true,
            },
          };
          safeSetStorage(STORAGE_KEYS.progress, JSON.stringify(nextMap));
          return nextMap;
        });
      }
      if (total >= 3) {
        completeMission('m3', true);
      }
      if (xpEarned > 0) {
        addXpAmount(xpEarned);
      }
      showToast(`کارنامه ثبت شد! +${toPersianDigits(xpEarned)} XP`);
    },
    [addXpAmount, completeMission, showToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const resetAllData = useCallback(() => {
    Object.values(STORAGE_KEYS).forEach((k) => safeRemoveStorage(k));
    setOnboarded(false);
    setStudentName('');
    setAvatarUrl(IMAGES.avatars[0]);
    setDailyGoalMinutes(20);
    setGrade(8);
    setXp(0);
    setStreakDays(0);
    setLessonProgressMap({});
    setSavedWords([]);
    setTalkNotes({});
    setMissionsDone([]);
    setQuizHistory([]);
    updateActiveLesson('s1');
    setLessonViewMode('detail');
    setScreen('welcome');
    showToast('تمام داده‌ها بازنشانی شد. سفر یادگیری را از نو آغاز کن!');
  }, [updateActiveLesson, showToast]);

  const totalLessonsCount = LESSONS.length;
  const completedLessonsCount = useMemo(
    () => LESSONS.filter((l) => Boolean(lessonProgressMap[l.id]?.read)).length,
    [lessonProgressMap]
  );
  const overallProgressPercent = Math.round((completedLessonsCount / totalLessonsCount) * 100);

  const averageQuizScore = useMemo(() => {
    if (quizHistory.length === 0) return 0;
    const sum = quizHistory.reduce((acc, item) => acc + item.percent, 0);
    return Math.round(sum / quizHistory.length);
  }, [quizHistory]);

  const levelInfo = useMemo(() => {
    let curIdx = 0;
    for (let i = 0; i < LEVELS.length; i++) {
      if (xp >= LEVELS[i].xp) {
        curIdx = i;
      }
    }
    const cur = LEVELS[curIdx];
    const next = LEVELS[curIdx + 1] || null;
    return {
      level: curIdx + 1,
      title: cur.name,
      nextLevel: next ? curIdx + 2 : null,
      nextTitle: next ? next.name : null,
      targetXp: next ? next.xp : cur.xp,
      currentFloorXp: cur.xp,
    };
  }, [xp]);

  const value: AppContextValue = {
    screen,
    onboarded,
    navigate,
    activeLessonId,
    setActiveLessonId: updateActiveLesson,
    lessonViewMode,
    setLessonViewMode,
    activeLessonTab,
    setActiveLessonTab,
    glossaryFilter,
    setGlossaryFilter,
    activeLibraryCategory,
    setActiveLibraryCategory,
    pendingQuizRequest,
    clearPendingQuizRequest,
    studentName,
    avatarUrl,
    dailyGoalMinutes,
    grade,
    xp,
    streakDays,
    lessonProgressMap,
    getLessonProgress,
    savedWords,
    toggleSavedWord,
    talkNotes,
    updateTalkNote,
    missionsDone,
    completeMission,
    quizHistory,
    notifications,
    updateProfileSetup,
    selectGrade,
    markLessonRead,
    recordQuizResult,
    markNotificationRead,
    markAllNotificationsRead,
    resetAllData,
    toastMessage,
    showToast,
    overallProgressPercent,
    completedLessonsCount,
    totalLessonsCount,
    averageQuizScore,
    levelInfo,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
