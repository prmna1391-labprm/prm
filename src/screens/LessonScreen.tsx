import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  CHAPTERS,
  GRAMMAR_CARDS,
  LESSONS,
  LITERARY_DEVICES,
  getLessonLabel,
  toPersianDigits,
} from '../data/curriculum';
import type { LessonTabId, LessonViewMode, TextbookLesson } from '../types';

const LESSON_TABS: { id: LessonTabId; label: string }[] = [
  { id: 'text', label: 'متن کامل' },
  { id: 'meaning', label: 'معنی روان' },
  { id: 'vocab', label: 'واژگان دشوار' },
  { id: 'device', label: 'آرایه و دانش' },
  { id: 'talk', label: 'گفت‌وگو و انشا' },
  { id: 'quiz', label: 'آزمون درس' },
];

export const LessonScreen: React.FC = () => {
  const {
    activeLessonId,
    setActiveLessonId,
    lessonViewMode,
    setLessonViewMode,
    activeLessonTab,
    setActiveLessonTab,
    getLessonProgress,
    markLessonRead,
    savedWords,
    toggleSavedWord,
    talkNotes,
    updateTalkNote,
    overallProgressPercent,
    completedLessonsCount,
    totalLessonsCount,
    navigate,
    showToast,
  } = useApp();

  const [selectedDeviceIndex, setSelectedDeviceIndex] = useState(0);

  const currentIdx = Math.max(
    0,
    LESSONS.findIndex((l) => l.id === activeLessonId)
  );
  const currentLesson = LESSONS[currentIdx];
  const nextLesson = LESSONS[currentIdx + 1] || null;
  const lessonProg = getLessonProgress(currentLesson.id);
  const chapterObj = CHAPTERS.find((c) => c.num === currentLesson.chapter);
  const selectedDevice = LITERARY_DEVICES[selectedDeviceIndex];

  const handleOpenLesson = (lessonId: string) => {
    setActiveLessonId(lessonId);
    setActiveLessonTab('text');
    setLessonViewMode('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderChapterGroup = (
    num: number,
    title: string,
    desc: string,
    groupLessons: TextbookLesson[]
  ) => {
    if (groupLessons.length === 0) return null;
    const isSpecial = num === 0;
    return (
      <section key={`${num}-${title}`} className="flex flex-col gap-gutter-md">
        <header className="flex items-center gap-gutter-md">
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center font-headline text-title-md shrink-0 ${
              isSpecial
                ? 'bg-antique-gold-soft text-light-secondary'
                : 'bg-emerald-tint text-light-primary'
            }`}
          >
            {isSpecial ? '✦' : toPersianDigits(num)}
          </div>
          <div className="flex flex-col">
            <h2 className="font-title text-title-lg text-light-on-surface">
              {isSpecial ? title : `فصل ${toPersianDigits(num)}: ${title}`}
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">{desc}</p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {groupLessons.map((lesson) => {
            const p = getLessonProgress(lesson.id);
            const isCurrent = lesson.id === currentLesson.id;
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => handleOpenLesson(lesson.id)}
                className={`text-right p-gutter-lg rounded-lg border transition-colors duration-state-change cursor-pointer flex items-start gap-gutter-md ${
                  p.read
                    ? 'bg-emerald-tint/35 border-light-primary/40 hover:border-light-primary'
                    : isCurrent
                    ? 'bg-light-surface-container-lowest border-light-primary shadow-sm'
                    : 'bg-light-surface-container-lowest border-light-outline-variant hover:border-light-primary'
                }`}
              >
                <span
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-label text-label-lg shrink-0 ${
                    p.read
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant'
                  }`}
                >
                  {p.read ? (
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      check
                    </span>
                  ) : lesson.kind ? (
                    '✦'
                  ) : (
                    toPersianDigits(lesson.num)
                  )}
                </span>

                <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-title text-title-md text-light-on-surface truncate">
                      {getLessonLabel(lesson)}
                    </h3>
                  </div>
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    {lesson.author} • {lesson.form}
                  </span>
                  <div className="flex flex-wrap gap-1.5 mt-1">
                    <span className="px-2 py-0.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm">
                      {lesson.type}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-tint text-light-primary font-label text-label-sm">
                      {lesson.device.name}
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm">
                      {lesson.grammar.name}
                    </span>
                    {p.quizDone && (
                      <span className="px-2 py-0.5 rounded-full bg-antique-gold-soft text-light-secondary font-label text-label-sm tabular-nums">
                        آزمون: {toPersianDigits(p.quiz)}٪
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    );
  };

  const VIEW_MODE_SWITCHES: { id: LessonViewMode; label: string; icon: string }[] = [
    { id: 'detail', label: 'مطالعه درس جاری', icon: 'auto_stories' },
    { id: 'directory', label: 'فهرست ۱۹ درس کتاب', icon: 'format_list_bulleted' },
    { id: 'devices', label: 'کاوشگر ۱۰ آرایه ادبی', icon: 'auto_awesome' },
    { id: 'grammar', label: 'مرجع دستور زبان', icon: 'spellcheck' },
  ];

  const lessonNotes = talkNotes[currentLesson.id] || {};
  const talkPrompts =
    currentLesson.talk && currentLesson.talk.length > 0
      ? currentLesson.talk
      : ['در این درس پرسش گفت‌وگویی ثبت نشده است؛ از متن درس یک پرسش طرح کن و پاسخ خود را بنویس.'];

  return (
    <main className="max-w-5xl w-full mx-auto px-page-margin md:px-gutter-xl pt-gutter-xl flex flex-col gap-gutter-xl">
      {/* Top Mode Navigation Bar */}
      <nav
        aria-label="حالت نمایش بخش آموزش"
        className="flex flex-wrap items-center gap-gutter-xs p-gutter-xs rounded-lg bg-light-surface-container-high"
      >
        {VIEW_MODE_SWITCHES.map((m) => {
          const active = lessonViewMode === m.id;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setLessonViewMode(m.id)}
              className={`flex-1 min-w-fit inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-md font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {m.icon}
              </span>
              <span>{m.label}</span>
            </button>
          );
        })}
      </nav>

      {/* DIRECTORY VIEW: All 6 Chapters & 19 Lessons */}
      {lessonViewMode === 'directory' && (
        <div className="flex flex-col gap-gutter-xl">
          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-light-primary">
                کتاب درسی فارسی پایه هشتم
              </span>
              <h1 className="font-headline text-headline-lg text-light-on-surface">
                فهرست فصل‌ها و درس‌ها
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant">
                ۶ فصل کامل، ۱۷ درس به‌همراه ستایش و نیایش — روی هر درس کلیک کن تا متن، معنی، واژگان و آزمونش باز شود.
              </p>
            </div>
            <div className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-md md:w-64 shrink-0 flex flex-col gap-gutter-xs">
              <div className="flex justify-between font-label text-label-md">
                <span className="text-light-on-surface">پیشرفت کتاب</span>
                <span className="text-light-primary tabular-nums">
                  {toPersianDigits(overallProgressPercent)}٪
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-light-surface-container-highest overflow-hidden">
                <div
                  className="h-full bg-light-primary rounded-full transition-all duration-300"
                  style={{ width: `${overallProgressPercent}%` }}
                />
              </div>
              <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                {toPersianDigits(completedLessonsCount)} از {toPersianDigits(totalLessonsCount)} درس خوانده شده
              </span>
            </div>
          </section>

          {renderChapterGroup(
            0,
            'ستایش',
            'آغاز کتاب فارسی هشتم',
            LESSONS.filter((l) => l.kind === 'ستایش')
          )}
          {CHAPTERS.map((ch) =>
            renderChapterGroup(
              ch.num,
              ch.title,
              ch.desc,
              LESSONS.filter((l) => l.chapter === ch.num && !l.kind)
            )
          )}
          {renderChapterGroup(
            0,
            'نیایش',
            'پایان کتاب فارسی هشتم',
            LESSONS.filter((l) => l.kind === 'نیایش')
          )}
        </div>
      )}

      {/* INTERACTIVE 10 LITERARY DEVICES EXPLORER */}
      {lessonViewMode === 'devices' && (
        <section className="flex flex-col gap-gutter-lg">
          <header className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              کاوشگر آرایه‌های ادبی پایه هشتم
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              هر آرایه را انتخاب کنید تا تعریف، نمونه از کتاب فارسی هشتم و تحلیل ادبی آن را ببینید.
            </p>
          </header>

          <div className="flex flex-wrap gap-gutter-sm">
            {LITERARY_DEVICES.map((device, i) => {
              const active = i === selectedDeviceIndex;
              return (
                <button
                  key={device.name}
                  type="button"
                  onClick={() => setSelectedDeviceIndex(i)}
                  className={`px-gutter-lg py-gutter-sm rounded-full font-label text-label-md transition-colors duration-state-change cursor-pointer ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-low text-light-on-surface border border-light-outline-variant hover:border-light-primary'
                  }`}
                >
                  {device.name}
                </button>
              );
            })}
          </div>

          <article className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
            <header className="flex items-center justify-between gap-gutter-sm">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                آرایه {selectedDevice.name}
              </h2>
              <span className="font-label text-label-md text-light-secondary bg-antique-gold-soft px-gutter-md py-gutter-xs rounded-full">
                آموزش تعاملی
              </span>
            </header>
            <p className="font-body text-body-lg text-light-on-surface-variant">{selectedDevice.desc}</p>
            <div className="p-gutter-lg rounded-md bg-light-surface-container-low border-r-2 border-antique-gold">
              <span className="font-label text-label-md text-light-secondary block mb-gutter-xs">
                مثال از کتاب فارسی هشتم:
              </span>
              <p className="font-title text-title-md text-light-on-surface">«{selectedDevice.example}»</p>
            </div>
            <div className="p-gutter-md rounded-md bg-emerald-tint text-body-md text-light-primary">
              <strong>تحلیل و تمرین:</strong> {selectedDevice.exercise}
            </div>
          </article>
        </section>
      )}

      {/* GRADE 8 GRAMMAR REFERENCE */}
      {lessonViewMode === 'grammar' && (
        <section className="flex flex-col gap-gutter-lg">
          <header className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg text-light-on-surface">
              مرجع دستور زبان فارسی پایه هشتم
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              مرور فشرده گروه اسمی، صفت‌های پیشین و پسین، نهاد و گزاره، مفعول، متمم و حذف فعل.
            </p>
          </header>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            {GRAMMAR_CARDS.map((card) => (
              <article
                key={card.title}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-lg shadow-sm flex flex-col justify-between gap-gutter-sm"
              >
                <div className="flex flex-col gap-gutter-sm">
                  <h2 className="font-title text-title-md text-light-primary">{card.title}</h2>
                  <p className="font-body text-body-md text-light-on-surface-variant">{card.body}</p>
                </div>
                <div className="p-gutter-sm rounded-sm bg-light-surface-container-low text-body-md text-light-on-surface">
                  {card.example}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* ACTIVE LESSON DETAIL VIEW */}
      {lessonViewMode === 'detail' && (
        <div className="flex flex-col gap-gutter-xl">
          {/* Quick Horizontal Lesson Switcher */}
          <div className="flex items-center gap-gutter-xs overflow-x-auto pb-1">
            {LESSONS.map((lesson) => {
              const active = lesson.id === currentLesson.id;
              const done = getLessonProgress(lesson.id).read;
              const shortTitle = lesson.kind
                ? lesson.kind
                : `درس ${toPersianDigits(lesson.num)}`;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => handleOpenLesson(lesson.id)}
                  title={getLessonLabel(lesson)}
                  className={`inline-flex items-center gap-1 px-gutter-md py-gutter-xs rounded-full font-label text-label-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : done
                      ? 'bg-emerald-tint text-light-primary border border-light-primary/30'
                      : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  {done && (
                    <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                      check_circle
                    </span>
                  )}
                  <span>{shortTitle}</span>
                </button>
              );
            })}
          </div>

          {/* Lesson Hero Card */}
          <section className="bg-light-primary text-light-on-primary rounded-xl p-gutter-xl shadow-sm flex flex-col gap-gutter-md">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div className="flex flex-wrap items-center gap-gutter-xs">
                <span className="px-gutter-md py-gutter-xs rounded-full bg-white/15 font-label text-label-md">
                  {chapterObj
                    ? `فصل ${toPersianDigits(chapterObj.num)}: ${chapterObj.title}`
                    : currentLesson.kind || 'آغاز کتاب'}
                </span>
                <span className="px-gutter-md py-gutter-xs rounded-full bg-white/15 font-label text-label-md">
                  {currentLesson.type}
                </span>
                <span className="px-gutter-md py-gutter-xs rounded-full bg-white/15 font-label text-label-md">
                  {currentLesson.form}
                </span>
                {lessonProg.read && (
                  <span className="inline-flex items-center gap-1 px-gutter-md py-gutter-xs rounded-full bg-antique-gold text-white font-label text-label-md">
                    <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                      check
                    </span>
                    <span>خوانده‌شده</span>
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setLessonViewMode('directory')}
                className="px-gutter-md py-gutter-xs rounded-md bg-white/15 hover:bg-white/25 font-label text-label-md transition-colors cursor-pointer"
              >
                بازگشت به فهرست
              </button>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <h1 className="font-display text-display-lg-mobile md:text-headline-lg text-white">
                {getLessonLabel(currentLesson)}
              </h1>
              <p className="font-label text-label-lg text-white/90">{currentLesson.author}</p>
              <p className="font-body text-body-md text-white/85 leading-relaxed mt-1">
                {currentLesson.intro}
              </p>
            </div>
          </section>

          {/* 6 Lesson Tabs */}
          <div className="flex flex-col gap-gutter-lg">
            <div
              role="tablist"
              aria-label="بخش‌های درس"
              className="flex flex-wrap p-gutter-xs rounded-lg bg-light-surface-container-high gap-gutter-xs"
            >
              {LESSON_TABS.map((tab) => {
                const isActive = activeLessonTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => setActiveLessonTab(tab.id)}
                    className={`flex-1 min-w-fit px-gutter-md py-gutter-sm rounded-md font-label text-label-md transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* TAB 1: Full Text */}
            {activeLessonTab === 'text' && (
              <div role="tabpanel" className="flex flex-col gap-gutter-lg">
                {currentLesson.text.map((block, idx) => (
                  <article
                    key={idx}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl shadow-sm flex flex-col gap-gutter-md"
                  >
                    <header className="flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
                      <span className="font-title text-title-md text-light-primary">
                        {block.label || (block.t === 'poem' ? 'متن شعر' : 'متن درس')}
                      </span>
                      <span className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low text-light-on-surface-variant font-label text-label-md">
                        {currentLesson.form}
                      </span>
                    </header>

                    {block.t === 'poem' ? (
                      <div className="flex flex-col gap-gutter-sm text-center py-gutter-sm">
                        {block.lines.map((line, lIdx) => (
                          <p
                            key={lIdx}
                            className="font-title text-title-md md:text-title-lg text-light-on-surface leading-loose"
                          >
                            {line}
                          </p>
                        ))}
                      </div>
                    ) : (
                      <div className="flex flex-col gap-gutter-md">
                        {block.lines.map((para, pIdx) => (
                          <p
                            key={pIdx}
                            className="font-body text-body-lg text-light-on-surface leading-loose text-pretty"
                          >
                            {para}
                          </p>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}

            {/* TAB 2: Fluent Meaning */}
            {activeLessonTab === 'meaning' && (
              <div role="tabpanel" className="flex flex-col gap-gutter-md">
                {currentLesson.meaning.map((m, idx) => (
                  <article
                    key={idx}
                    className={`bg-light-surface-container-lowest border border-light-outline-variant border-r-4 rounded-lg p-gutter-lg shadow-sm flex flex-col gap-gutter-xs ${
                      idx % 2 === 0 ? 'border-r-light-primary' : 'border-r-antique-gold'
                    }`}
                  >
                    <p className="font-title text-title-md text-light-on-surface leading-relaxed">
                      {m.verse}
                    </p>
                    <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                      <strong>معنی روان:</strong> {m.meaning}
                    </p>
                  </article>
                ))}
              </div>
            )}

            {/* TAB 3: Difficult Vocabulary */}
            {activeLessonTab === 'vocab' && (
              <div role="tabpanel" className="flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    واژه‌های مهم این درس را برای مرور بعدی با نشانک ذخیره کنید.
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      navigate('glossary', { glossaryFilter: currentLesson.id })
                    }
                    className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
                  >
                    مشاهده در واژه‌نامه
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                  {currentLesson.vocab.map((v) => {
                    const isSaved = savedWords.includes(v.w);
                    return (
                      <article
                        key={v.w}
                        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex items-center justify-between gap-gutter-md"
                      >
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-gutter-xs">
                            <span className="font-title text-title-md text-light-primary">
                              {v.w}
                            </span>
                            {v.hard && (
                              <span className="px-2 py-0.5 rounded-full bg-antique-gold-soft text-light-secondary font-label text-label-sm">
                                دشوار
                              </span>
                            )}
                          </div>
                          <span className="font-body text-body-md text-light-on-surface-variant">
                            {v.m}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleSavedWord(v.w)}
                          aria-label={`ذخیره واژه ${v.w}`}
                          aria-pressed={isSaved}
                          className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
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
                      </article>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 4: Literary Devices, Grammar, Spelling & Literary Knowledge */}
            {activeLessonTab === 'device' && (
              <div role="tabpanel" className="flex flex-col gap-gutter-md">
                <article className="bg-antique-gold-soft/50 border border-antique-gold/40 rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-gutter-xs text-light-secondary font-title text-title-md">
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                        auto_awesome
                      </span>
                      <span>آرایه ادبی: {currentLesson.device.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLessonViewMode('devices')}
                      className="font-label text-label-md text-light-secondary hover:underline cursor-pointer"
                    >
                      کاوشگر ۱۰ آرایه
                    </button>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface leading-relaxed">
                    {currentLesson.device.desc}
                  </p>
                  <div className="p-gutter-sm rounded-md bg-light-surface-container-lowest text-body-md text-light-on-surface">
                    <strong>مثال:</strong> {currentLesson.device.example}
                  </div>
                </article>

                <article className="bg-emerald-tint/60 border border-light-primary/30 rounded-lg p-gutter-lg flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-gutter-xs text-light-primary font-title text-title-md">
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                        spellcheck
                      </span>
                      <span>دانش زبانی: {currentLesson.grammar.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setLessonViewMode('grammar')}
                      className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
                    >
                      مرجع دستور زبان
                    </button>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface leading-relaxed">
                    {currentLesson.grammar.desc}
                  </p>
                  <div className="p-gutter-sm rounded-md bg-light-surface-container-lowest text-body-md text-light-on-surface">
                    <strong>مثال:</strong> {currentLesson.grammar.example}
                  </div>
                </article>

                <article className="bg-light-surface-container-low border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
                  <div className="flex items-center gap-gutter-xs text-light-on-surface font-title text-title-md">
                    <span className="material-symbols-outlined text-title-lg text-light-primary" aria-hidden="true">
                      edit_note
                    </span>
                    <span>نکته املایی و امتحانی</span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant leading-relaxed">
                    {currentLesson.spelling}
                  </p>
                </article>

                {currentLesson.lit && (
                  <article className="bg-emerald-tint/40 border border-light-primary/25 rounded-lg p-gutter-lg flex flex-col gap-gutter-xs">
                    <div className="flex items-center gap-gutter-xs text-light-primary font-title text-title-md">
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                        menu_book
                      </span>
                      <span>دانش ادبی درس</span>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface leading-relaxed">
                      {currentLesson.lit}
                    </p>
                  </article>
                )}
              </div>
            )}

            {/* TAB 5: Talk & Essay */}
            {activeLessonTab === 'talk' && (
              <div role="tabpanel" className="flex flex-col gap-gutter-md">
                <div className="bg-antique-gold-soft/50 border border-antique-gold/40 rounded-lg p-gutter-lg flex flex-col gap-1">
                  <div className="flex items-center gap-gutter-xs font-title text-title-md text-light-secondary">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      format_quote
                    </span>
                    <span>گفت‌وگو و فعالیت نوشتاری</span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface">
                    به این پرسش‌ها با زبان خودت پاسخ بده؛ یادداشت‌هایت به صورت خودکار ذخیره می‌شوند.
                  </p>
                </div>

                {talkPrompts.map((prompt, idx) => (
                  <article
                    key={idx}
                    className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
                  >
                    <div className="flex items-start gap-gutter-sm">
                      <span className="w-7 h-7 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-label text-label-md shrink-0">
                        {toPersianDigits(idx + 1)}
                      </span>
                      <p className="font-title text-title-md text-light-on-surface">{prompt}</p>
                    </div>
                    <textarea
                      rows={3}
                      value={lessonNotes[idx] || ''}
                      onChange={(e) => updateTalkNote(currentLesson.id, idx, e.target.value)}
                      placeholder="پاسخ خود را اینجا بنویس..."
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-low p-gutter-md font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-2 focus:ring-light-primary"
                    />
                  </article>
                ))}
              </div>
            )}

            {/* TAB 6: Lesson Quiz Launch */}
            {activeLessonTab === 'quiz' && (
              <div
                role="tabpanel"
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-gutter-xl text-center flex flex-col items-center gap-gutter-md"
              >
                <div className="w-14 h-14 rounded-full bg-emerald-tint text-light-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-headline-lg" aria-hidden="true">
                    quiz
                  </span>
                </div>
                <h2 className="font-headline text-headline-md text-light-on-surface">
                  آزمون {getLessonLabel(currentLesson)}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {toPersianDigits(currentLesson.quiz.length)} پرسش چهارگزینه‌ای از متن، واژگان و آرایه‌های این درس
                  {lessonProg.quizDone
                    ? ` • بهترین نمره شما: ${toPersianDigits(lessonProg.quiz)}٪`
                    : ''}
                </p>
                <button
                  type="button"
                  onClick={() =>
                    navigate('quiz', {
                      startQuiz: { mode: 'lesson', lessonId: currentLesson.id },
                    })
                  }
                  className="inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    play_arrow
                  </span>
                  <span>شروع آزمون این درس</span>
                </button>
              </div>
            )}
          </div>

          {/* Lesson Action Footer */}
          <footer className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-md border-t border-light-outline-variant">
            <button
              type="button"
              onClick={() => markLessonRead(currentLesson.id)}
              className={`inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md font-label text-label-lg transition-colors cursor-pointer ${
                lessonProg.read
                  ? 'bg-emerald-tint text-light-primary border border-light-primary'
                  : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
              }`}
            >
              <span
                className="material-symbols-outlined text-title-md"
                style={lessonProg.read ? { fontVariationSettings: "'FILL' 1" } : undefined}
                aria-hidden="true"
              >
                {lessonProg.read ? 'task_alt' : 'check_circle'}
              </span>
              <span>
                {lessonProg.read
                  ? 'خوانده شد'
                  : 'علامت‌گذاری به‌عنوان خوانده‌شده (+۱۵ XP)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (nextLesson) {
                  handleOpenLesson(nextLesson.id);
                } else {
                  showToast('به پایان کتاب رسیدی! آفرین.');
                  setLessonViewMode('directory');
                }
              }}
              className="inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-md rounded-md bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer"
            >
              <span>{nextLesson ? `درس بعدی: ${nextLesson.title}` : 'بازگشت به فهرست کتاب'}</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
            </button>
          </footer>
        </div>
      )}
    </main>
  );
};
