import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  DESCRIPTIVE_BANK,
  EXAM_BANK,
  LESSONS,
  getLessonLabel,
  toPersianDigits,
} from '../data/curriculum';
import type { LessonQuizQuestion, QuizModeId } from '../types';

interface QuizScreenProps {
  timerSeconds: number;
  setTimerSeconds: React.Dispatch<React.SetStateAction<number>>;
}

interface ActiveQuizSession {
  mode: QuizModeId;
  title: string;
  questions: LessonQuizQuestion[];
  idx: number;
  score: number;
  answers: { q: string; correct: boolean; lesson?: string }[];
  lessonId?: string;
  selectedOption: number | null;
  totalTime: number;
  timedOut: boolean;
}

type QuizViewState = 'hub' | 'run' | 'result' | 'descriptive';

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const QUIZ_MODE_CARDS: {
  id: QuizModeId;
  title: string;
  desc: string;
  icon: string;
  accent: 'gold' | 'emerald';
}[] = [
  {
    id: 'daily',
    title: 'آزمون روزانه',
    desc: '۵ پرسش ترکیبی از همهٔ دروس • ۳ دقیقه',
    icon: 'schedule',
    accent: 'gold',
  },
  {
    id: 'chapter',
    title: 'آزمون فصل اول و دوم',
    desc: '۶ پرسش از فصل‌های نخست و دوم • ۵ دقیقه',
    icon: 'menu_book',
    accent: 'emerald',
  },
  {
    id: 'final',
    title: 'آزمون جامع کتاب هشتم',
    desc: '۱۰ پرسش از کل ۱۹ درس کتاب • ۸ دقیقه',
    icon: 'target',
    accent: 'emerald',
  },
  {
    id: 'exam',
    title: 'نمونه سؤال امتحانی ۱۴۰۲',
    desc: '۱۰ پرسش واقعی از ۳۱ سؤال امتحانات مدارس • ۶ دقیقه',
    icon: 'workspace_premium',
    accent: 'gold',
  },
  {
    id: 'descriptive',
    title: 'تمرین تشریحی و تحلیلی',
    desc: '۵ پرسش تشریحی همراه با پاسخ نمونه و خودارزیابی',
    icon: 'edit_note',
    accent: 'emerald',
  },
];

const PERSIAN_LETTERS = ['الف', 'ب', 'ج', 'د'];

export const QuizScreen: React.FC<QuizScreenProps> = ({ timerSeconds, setTimerSeconds }) => {
  const {
    quizHistory,
    recordQuizResult,
    completeMission,
    pendingQuizRequest,
    clearPendingQuizRequest,
    showToast,
  } = useApp();

  const [viewState, setViewState] = useState<QuizViewState>('hub');
  const [session, setSession] = useState<ActiveQuizSession | null>(null);

  // Descriptive practice state
  const [descTexts, setDescTexts] = useState<string[]>(Array(DESCRIPTIVE_BANK.length).fill(''));
  const [descRevealed, setDescRevealed] = useState<boolean[]>(
    Array(DESCRIPTIVE_BANK.length).fill(false)
  );
  const [descSelfScore, setDescSelfScore] = useState<(boolean | null)[]>(
    Array(DESCRIPTIVE_BANK.length).fill(null)
  );
  const [descSubmitted, setDescSubmitted] = useState(false);

  const startQuiz = useCallback(
    (mode: QuizModeId, lessonId?: string) => {
      if (mode === 'descriptive') {
        setDescTexts(Array(DESCRIPTIVE_BANK.length).fill(''));
        setDescRevealed(Array(DESCRIPTIVE_BANK.length).fill(false));
        setDescSelfScore(Array(DESCRIPTIVE_BANK.length).fill(null));
        setDescSubmitted(false);
        setTimerSeconds(300);
        setViewState('descriptive');
        return;
      }

      let questions: LessonQuizQuestion[] = [];
      let totalTime = 180;
      let title = 'آزمون روزانه';

      if (mode === 'lesson' && lessonId) {
        const l = LESSONS.find((x) => x.id === lessonId);
        questions = shuffleArray((l ? l.quiz : []).map((q) => ({ ...q, lesson: l?.title })));
        totalTime = Math.max(60, questions.length * 40);
        title = `آزمون ${getLessonLabel(l)}`;
      } else if (mode === 'daily') {
        const pool = LESSONS.flatMap((l) => l.quiz.map((q) => ({ ...q, lesson: l.title })));
        questions = shuffleArray(pool).slice(0, 5);
        totalTime = 180;
        title = 'آزمون روزانه';
      } else if (mode === 'chapter') {
        const pool = LESSONS.filter((l) => l.chapter === 1 || l.chapter === 2).flatMap((l) =>
          l.quiz.map((q) => ({ ...q, lesson: l.title }))
        );
        questions = shuffleArray(pool).slice(0, 6);
        totalTime = 300;
        title = 'آزمون فصل اول و دوم';
      } else if (mode === 'exam') {
        questions = shuffleArray(EXAM_BANK.map((q) => ({ ...q }))).slice(0, 10);
        totalTime = 360;
        title = 'نمونه سؤال امتحانی';
      } else {
        const pool = LESSONS.flatMap((l) => l.quiz.map((q) => ({ ...q, lesson: l.title })));
        questions = shuffleArray(pool).slice(0, 10);
        totalTime = 480;
        title = 'آزمون جامع کتاب هشتم';
      }

      if (questions.length === 0) {
        showToast('پرسشی برای این آزمون یافت نشد.');
        return;
      }

      setTimerSeconds(totalTime);
      setSession({
        mode,
        title,
        questions,
        idx: 0,
        score: 0,
        answers: [],
        lessonId,
        selectedOption: null,
        totalTime,
        timedOut: false,
      });
      setViewState('run');
    },
    [setTimerSeconds, showToast]
  );

  useEffect(() => {
    if (pendingQuizRequest) {
      startQuiz(pendingQuizRequest.mode, pendingQuizRequest.lessonId);
      clearPendingQuizRequest();
    }
  }, [pendingQuizRequest, startQuiz, clearPendingQuizRequest]);

  const finishActiveQuiz = useCallback(
    (finalSession: ActiveQuizSession, timedOut: boolean) => {
      const total = finalSession.questions.length;
      const xpEarned = finalSession.score * 10;
      const modeLabel =
        finalSession.mode === 'exam'
          ? 'نمونه سؤال مدارس'
          : finalSession.mode === 'final'
          ? 'جامع'
          : finalSession.mode === 'chapter'
          ? 'فصلی'
          : finalSession.mode === 'lesson'
          ? 'درسی'
          : 'روزانه';

      recordQuizResult(
        finalSession.title,
        modeLabel,
        finalSession.score,
        total,
        xpEarned,
        finalSession.lessonId
      );
      setSession({ ...finalSession, timedOut });
      setViewState('result');
    },
    [recordQuizResult]
  );

  // Countdown timer in active quiz runner
  useEffect(() => {
    if (viewState !== 'run' || !session) return;
    const interval = window.setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [viewState, session, setTimerSeconds]);

  // Auto-finish on timer expiry
  useEffect(() => {
    if (viewState === 'run' && session && timerSeconds === 0) {
      finishActiveQuiz(session, true);
    }
  }, [viewState, session, timerSeconds, finishActiveQuiz]);

  const handleAnswerOption = (optIdx: number) => {
    if (!session || session.selectedOption !== null) return;
    const currentQ = session.questions[session.idx];
    const isCorrect = optIdx === currentQ.answer;
    if (session.idx === 2) {
      completeMission('m3');
    }
    setSession((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        selectedOption: optIdx,
        score: isCorrect ? prev.score + 1 : prev.score,
        answers: [
          ...prev.answers,
          { q: currentQ.q, correct: isCorrect, lesson: currentQ.lesson },
        ],
      };
    });
  };

  const handleNextQuestion = () => {
    if (!session) return;
    if (session.idx < session.questions.length - 1) {
      setSession({
        ...session,
        idx: session.idx + 1,
        selectedOption: null,
      });
    } else {
      finishActiveQuiz(session, false);
    }
  };

  /* ---------------- VIEW 1: QUIZ HUB ---------------- */
  if (viewState === 'hub') {
    return (
      <main className="max-w-5xl w-full mx-auto px-page-margin md:px-gutter-xl pt-gutter-xl flex flex-col gap-gutter-xl">
        <section className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            آزمون‌ساز هوشمند پایه هشتم
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            آزمون‌های زمان‌دار از متن ۱۹ درس، واژگان، آرایه‌ها و ۳۱ نمونه‌سؤال واقعی امتحانات مدارس کشور.
          </p>
        </section>

        <section
          aria-label="حالت‌های آزمون"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch"
        >
          {QUIZ_MODE_CARDS.map((card) => (
            <article
              key={card.id}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-md hover:border-light-primary transition-colors"
            >
              <div className="flex flex-col gap-gutter-sm">
                <div
                  className={`w-11 h-11 rounded-md flex items-center justify-center ${
                    card.accent === 'gold'
                      ? 'bg-antique-gold-soft text-light-secondary'
                      : 'bg-emerald-tint text-light-primary'
                  }`}
                >
                  <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                    {card.icon}
                  </span>
                </div>
                <h2 className="font-title text-title-md text-light-on-surface">{card.title}</h2>
                <p className="font-body text-body-md text-light-on-surface-variant">{card.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => startQuiz(card.id)}
                className="w-full py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                شروع آزمون
              </button>
            </article>
          ))}
        </section>

        <section aria-label="تاریخچه آزمون‌ها" className="flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg text-light-on-surface">تاریخچه آزمون‌های اخیر</h2>
          {quizHistory.length === 0 ? (
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-xl text-center flex flex-col items-center gap-gutter-xs">
              <span className="material-symbols-outlined text-headline-lg text-light-on-surface-variant">
                quiz
              </span>
              <span className="font-title text-title-md text-light-on-surface">
                هنوز آزمونی برگزار نکرده‌ای
              </span>
              <span className="font-body text-body-md text-light-on-surface-variant">
                یکی از آزمون‌های بالا را انتخاب کن و سطح دانشت را بسنج.
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              {quizHistory.slice(0, 6).map((item) => (
                <div
                  key={item.id}
                  className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex items-center justify-between gap-gutter-md"
                >
                  <div className="flex flex-col gap-1">
                    <span className="font-title text-title-md text-light-on-surface">
                      {item.title}
                    </span>
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      {item.meta} • {toPersianDigits(item.total)} پرسش
                    </span>
                  </div>
                  <span
                    className={`px-gutter-md py-gutter-xs rounded-full font-headline text-title-md tabular-nums ${
                      item.percent >= 70
                        ? 'bg-emerald-tint text-light-primary'
                        : item.percent >= 40
                        ? 'bg-antique-gold-soft text-light-secondary'
                        : 'bg-light-error-container text-light-on-error-container'
                    }`}
                  >
                    {toPersianDigits(item.percent)}٪
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    );
  }

  /* ---------------- VIEW 2: ACTIVE QUIZ RUNNER ---------------- */
  if (viewState === 'run' && session) {
    const q = session.questions[session.idx];
    const isAnswered = session.selectedOption !== null;
    const isCorrect = isAnswered && session.selectedOption === q.answer;
    const progressPct = Math.round(
      ((session.idx + (isAnswered ? 1 : 0)) / session.questions.length) * 100
    );

    return (
      <main className="max-w-3xl w-full mx-auto px-page-margin md:px-gutter-xl pt-gutter-xl flex flex-col gap-gutter-xl">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-gutter-xs">
            <span className="px-gutter-md py-gutter-xs rounded-full bg-emerald-tint text-light-primary font-label text-label-md">
              {session.title}
            </span>
            <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
              پرسش {toPersianDigits(session.idx + 1)} از{' '}
              {toPersianDigits(session.questions.length)}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setSession(null);
              setViewState('hub');
            }}
            className="px-gutter-md py-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-md hover:border-light-primary cursor-pointer"
          >
            خروج از آزمون
          </button>
        </div>

        <div className="w-full h-2 rounded-full bg-light-surface-container-highest overflow-hidden">
          <div
            className="h-full bg-light-primary rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center gap-gutter-xs">
            <span className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-label-md">
              {q.lesson ? `درس: ${q.lesson}` : 'نمونه سؤال امتحانی'}
            </span>
            {q.topic && (
              <span className="px-gutter-md py-gutter-xs rounded-full bg-antique-gold-soft text-light-secondary font-label text-label-md">
                {q.topic}
              </span>
            )}
          </div>

          {q.src && (
            <span className="font-label text-label-md text-light-on-surface-variant">
              منبع: {q.src}
            </span>
          )}

          <h2 className="font-title text-title-lg text-light-on-surface leading-relaxed">{q.q}</h2>

          <div className="flex flex-col gap-gutter-sm">
            {q.options.map((opt, oIdx) => {
              let cls =
                'bg-light-surface-container-low border-light-outline-variant text-light-on-surface hover:border-light-primary cursor-pointer';
              if (isAnswered) {
                if (oIdx === q.answer) {
                  cls = 'bg-emerald-tint border-light-primary text-light-primary font-semibold';
                } else if (oIdx === session.selectedOption) {
                  cls = 'bg-light-error-container border-light-error text-light-on-error-container';
                } else {
                  cls =
                    'bg-light-surface-container-low border-light-outline-variant text-light-on-surface-variant opacity-70';
                }
              }
              return (
                <button
                  key={oIdx}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleAnswerOption(oIdx)}
                  className={`w-full text-right p-gutter-lg rounded-md border transition-colors font-body text-body-md flex items-center justify-between gap-gutter-sm ${cls}`}
                >
                  <div className="flex items-center gap-gutter-md">
                    <span className="w-7 h-7 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center font-label text-label-md shrink-0">
                      {PERSIAN_LETTERS[oIdx] || toPersianDigits(oIdx + 1)}
                    </span>
                    <span>{opt}</span>
                  </div>
                  {isAnswered && oIdx === q.answer && (
                    <span className="material-symbols-outlined text-title-md text-light-primary">
                      check_circle
                    </span>
                  )}
                  {isAnswered && oIdx === session.selectedOption && oIdx !== q.answer && (
                    <span className="material-symbols-outlined text-title-md text-light-error">
                      cancel
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div
              className={`p-gutter-lg rounded-md border-r-4 flex flex-col gap-gutter-xs ${
                isCorrect
                  ? 'bg-emerald-tint/60 border-r-light-primary'
                  : 'bg-light-error-container/60 border-r-light-error'
              }`}
            >
              <span
                className={`font-title text-title-md ${
                  isCorrect ? 'text-light-primary' : 'text-light-on-error-container'
                }`}
              >
                {isCorrect
                  ? 'آفرین! پاسخ درست است.'
                  : `پاسخ درست: ${q.options[q.answer]}`}
              </span>
              <p className="font-body text-body-md text-light-on-surface">{q.explain}</p>
            </div>
          )}

          {isAnswered && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleNextQuestion}
                className="inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
              >
                <span>
                  {session.idx < session.questions.length - 1 ? 'پرسش بعدی' : 'مشاهده نتیجه'}
                </span>
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {session.idx < session.questions.length - 1 ? 'arrow_back' : 'check_circle'}
                </span>
              </button>
            </div>
          )}
        </article>
      </main>
    );
  }

  /* ---------------- VIEW 3: QUIZ RESULT & BREAKDOWN ---------------- */
  if (viewState === 'result' && session) {
    const total = session.questions.length;
    const pct = total > 0 ? Math.round((session.score / total) * 100) : 0;
    const xpGain = session.score * 10;
    const msg =
      pct >= 90
        ? 'فوق‌العاده! تو یک استاد سخنی.'
        : pct >= 70
        ? 'آفرین! عملکرد خوبی داشتی.'
        : pct >= 40
        ? 'خوب بود؛ کمی دیگر تمرین کن.'
        : 'اشکالی ندارد؛ درسنامه را مرور کن و دوباره تلاش کن.';

    return (
      <main className="max-w-3xl w-full mx-auto px-page-margin md:px-gutter-xl pt-gutter-xl flex flex-col gap-gutter-xl">
        <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl text-center shadow-sm flex flex-col items-center gap-gutter-md">
          <div
            className={`w-20 h-20 rounded-full flex items-center justify-center ${
              pct >= 70
                ? 'bg-emerald-tint text-light-primary'
                : 'bg-antique-gold-soft text-light-secondary'
            }`}
          >
            <span
              className="material-symbols-outlined text-display-lg-mobile"
              style={{ fontVariationSettings: "'FILL' 1" }}
              aria-hidden="true"
            >
              emoji_events
            </span>
          </div>
          <h1 className="font-display text-display-lg text-light-on-surface tabular-nums">
            {toPersianDigits(pct)}٪
          </h1>
          <p className="font-label text-label-lg text-light-on-surface-variant">
            {session.title}
            {session.timedOut ? ' • زمان به پایان رسید' : ''}
          </p>
          <p className="font-body text-body-lg text-light-on-surface">{msg}</p>
          <div className="flex flex-wrap justify-center gap-gutter-sm">
            <span className="px-gutter-md py-gutter-xs rounded-full bg-emerald-tint text-light-primary font-label text-label-md tabular-nums">
              {toPersianDigits(session.score)} از {toPersianDigits(total)} پاسخ درست
            </span>
            <span className="px-gutter-md py-gutter-xs rounded-full bg-antique-gold-soft text-light-secondary font-label text-label-md tabular-nums">
              +{toPersianDigits(xpGain)} XP
            </span>
          </div>
          <div className="flex flex-wrap justify-center gap-gutter-md mt-gutter-sm">
            <button
              type="button"
              onClick={() => {
                setSession(null);
                setViewState('hub');
              }}
              className="px-gutter-xl py-gutter-md rounded-md border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-lg hover:border-light-primary cursor-pointer"
            >
              بازگشت به آزمون‌ها
            </button>
            <button
              type="button"
              onClick={() => startQuiz(session.mode, session.lessonId)}
              className="px-gutter-xl py-gutter-md rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container cursor-pointer"
            >
              تلاش دوباره
            </button>
          </div>
        </article>

        <section className="flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-lg text-light-on-surface">تحلیل پاسخ‌ها</h2>
          <div className="flex flex-col gap-gutter-sm">
            {session.answers.map((ans, idx) => (
              <div
                key={idx}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-md flex items-center justify-between gap-gutter-md"
              >
                <div className="flex items-center gap-gutter-md">
                  <span
                    className={`w-8 h-8 rounded-full text-white flex items-center justify-center font-label text-label-md shrink-0 ${
                      ans.correct ? 'bg-light-primary' : 'bg-light-error'
                    }`}
                  >
                    {toPersianDigits(idx + 1)}
                  </span>
                  <div className="flex flex-col">
                    <span className="font-body text-body-md text-light-on-surface">{ans.q}</span>
                    {ans.lesson && (
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {ans.lesson}
                      </span>
                    )}
                  </div>
                </div>
                <span
                  className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-md shrink-0 ${
                    ans.correct
                      ? 'bg-emerald-tint text-light-primary'
                      : 'bg-light-error-container text-light-on-error-container'
                  }`}
                >
                  {ans.correct ? 'درست' : 'نادرست'}
                </span>
              </div>
            ))}
          </div>
        </section>
      </main>
    );
  }

  /* ---------------- VIEW 4: DESCRIPTIVE PRACTICE ---------------- */
  const descScore = descSelfScore.filter((s) => s === true).length;
  return (
    <main className="max-w-3xl w-full mx-auto px-page-margin md:px-gutter-xl pt-gutter-xl flex flex-col gap-gutter-xl">
      <div className="flex items-center justify-between gap-gutter-sm">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            تمرین تشریحی پایه هشتم
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant">
            پاسخ خود را بنویسید، سپس با پاسخ نمونه مقایسه و خودارزیابی کنید.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setViewState('hub')}
          className="px-gutter-md py-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-md hover:border-light-primary cursor-pointer"
        >
          بازگشت به آزمون‌ها
        </button>
      </div>

      <div className="flex flex-col gap-gutter-lg">
        {DESCRIPTIVE_BANK.map((item, qIdx) => {
          const isRev = descRevealed[qIdx];
          const mark = descSelfScore[qIdx];
          return (
            <article
              key={item.id}
              className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-sm flex flex-col gap-gutter-md"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="px-gutter-md py-gutter-xs rounded-full bg-emerald-tint text-light-primary font-label text-label-md">
                  پرسش {toPersianDigits(qIdx + 1)}
                </span>
                <span className="px-gutter-md py-gutter-xs rounded-full bg-antique-gold-soft text-light-secondary font-label text-label-md">
                  {item.topic}
                </span>
              </div>
              <h2 className="font-title text-title-md text-light-on-surface leading-relaxed">
                {item.prompt}
              </h2>
              <textarea
                rows={3}
                value={descTexts[qIdx]}
                onChange={(e) => {
                  const val = e.target.value;
                  setDescTexts((prev) => {
                    const next = [...prev];
                    next[qIdx] = val;
                    return next;
                  });
                }}
                placeholder="پاسخ تشریحی خود را اینجا بنویسید..."
                className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-md font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-2 focus:ring-light-primary"
              />
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <button
                  type="button"
                  onClick={() =>
                    setDescRevealed((prev) => {
                      const next = [...prev];
                      next[qIdx] = true;
                      return next;
                    })
                  }
                  className="px-gutter-lg py-gutter-sm rounded-md bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer"
                >
                  بررسی پاسخ نمونه
                </button>
                {isRev && (
                  <div className="flex items-center gap-gutter-xs">
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      خودارزیابی:
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDescSelfScore((prev) => {
                          const next = [...prev];
                          next[qIdx] = true;
                          return next;
                        })
                      }
                      className={`px-gutter-md py-gutter-xs rounded-md border font-label text-label-md cursor-pointer ${
                        mark === true
                          ? 'bg-emerald-tint border-light-primary text-light-primary'
                          : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
                      }`}
                    >
                      درست نوشتم
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDescSelfScore((prev) => {
                          const next = [...prev];
                          next[qIdx] = false;
                          return next;
                        })
                      }
                      className={`px-gutter-md py-gutter-xs rounded-md border font-label text-label-md cursor-pointer ${
                        mark === false
                          ? 'bg-light-error-container border-light-error text-light-on-error-container'
                          : 'bg-light-surface-container-low border-light-outline-variant text-light-on-surface'
                      }`}
                    >
                      نیاز به مرور
                    </button>
                  </div>
                )}
              </div>
              {isRev && (
                <div className="p-gutter-md rounded-md bg-emerald-tint/50 border-r-2 border-light-primary flex flex-col gap-1">
                  <span className="font-label text-label-md text-light-primary">پاسخ نمونه:</span>
                  <p className="font-body text-body-md text-light-on-surface">{item.answer}</p>
                </div>
              )}
            </article>
          );
        })}
      </div>

      <div className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-gutter-lg flex flex-wrap items-center justify-between gap-gutter-md">
        <span className="font-body text-body-md text-light-on-surface tabular-nums">
          خودارزیابی درست: {toPersianDigits(descScore)} از{' '}
          {toPersianDigits(DESCRIPTIVE_BANK.length)} پرسش
        </span>
        <button
          type="button"
          disabled={descSubmitted}
          onClick={() => {
            setDescSubmitted(true);
            recordQuizResult(
              'تمرین تشریحی پایه هشتم',
              'تشریحی',
              descScore,
              DESCRIPTIVE_BANK.length,
              descScore * 15
            );
          }}
          className="px-gutter-xl py-gutter-md rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-50 cursor-pointer"
        >
          {descSubmitted ? 'کارنامه ثبت شد' : 'ثبت کارنامه تشریحی'}
        </button>
      </div>
    </main>
  );
};
